import { expect, test } from '@playwright/test';

interface FontCMap {
  byteWidth: 1 | 2;
  map: Map<string, string>;
}

function decodePdfLiteralBytes(rawLiteral: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < rawLiteral.length; i += 1) {
    const ch = rawLiteral[i];
    if (ch !== '\\') {
      bytes.push(rawLiteral.charCodeAt(i) & 0xff);
      continue;
    }
    const next = rawLiteral[i + 1];
    if (next === undefined) break;
    if (next >= '0' && next <= '7') {
      const oct = rawLiteral.slice(i + 1, i + 4).match(/^[0-7]{1,3}/)?.[0] ?? next;
      bytes.push(Number.parseInt(oct, 8) & 0xff);
      i += oct.length;
    } else {
      const escMap: Record<string, number> = { n: 10, r: 13, t: 9, b: 8, f: 12, '(': 40, ')': 41, '\\': 92 };
      bytes.push(escMap[next] ?? (rawLiteral.charCodeAt(i + 1) & 0xff));
      i += 1;
    }
  }
  return bytes;
}

function parseToUnicodeCMap(cmapStream: string): FontCMap {
  const map = new Map<string, string>();
  const spaceMatch = cmapStream.match(/begincodespacerange\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/);
  const byteWidth: 1 | 2 = spaceMatch && spaceMatch[1].length >= 4 ? 2 : 1;

  const decodeHexUtf16 = (hex: string): string => {
    const clean = hex.trim();
    let out = '';
    for (let i = 0; i + 3 < clean.length; i += 4) {
      out += String.fromCharCode(Number.parseInt(clean.slice(i, i + 4), 16));
    }
    return out;
  };

  for (const sec of cmapStream.matchAll(/beginbfchar\s*([\s\S]*?)\s*endbfchar/g)) {
    for (const line of sec[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
      map.set(line[1].toUpperCase().padStart(byteWidth * 2, '0'), decodeHexUtf16(line[2]));
    }
  }
  for (const sec of cmapStream.matchAll(/beginbfrange\s*([\s\S]*?)\s*endbfrange/g)) {
    for (const line of sec[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
      const start = Number.parseInt(line[1], 16);
      const end = Number.parseInt(line[2], 16);
      const destStart = Number.parseInt(line[3], 16);
      const width = byteWidth * 2;
      for (let code = start; code <= end; code += 1) {
        const key = code.toString(16).toUpperCase().padStart(width, '0');
        map.set(key, String.fromCharCode(destStart + (code - start)));
      }
    }
  }
  return { byteWidth, map };
}

async function extractChromiumPdfMetrics(pdfBytes: Uint8Array): Promise<{ pageCount: number; text: string }> {
  const decoder = new TextDecoder('latin1');
  const raw = decoder.decode(pdfBytes);
  const pageMatches = raw.match(/\/Type\s*\/Page\b(?!s)/g) ?? [];
  const countMatch = raw.match(/\/Type\s*\/Pages\b[\s\S]*?\/Count\s+(\d+)/);
  const pageCount = countMatch ? Number(countMatch[1]) : pageMatches.length;

  const objBodyById = new Map<string, string>();
  const streamTextByObjId = new Map<string, string>();
  const objRegex = /(\d+)\s+0\s+obj\b/g;
  for (const match of raw.matchAll(objRegex)) {
    const objId = match[1];
    const objStart = (match.index ?? 0) + match[0].length;
    const objEnd = raw.indexOf('endobj', objStart);
    if (objEnd < 0) continue;
    const objRaw = raw.slice(objStart, objEnd);
    const streamRel = objRaw.indexOf('stream');
    if (streamRel < 0) {
      objBodyById.set(objId, objRaw);
      continue;
    }
    const objHeader = objRaw.slice(0, streamRel);
    objBodyById.set(objId, objHeader);
    if (objHeader.includes('/Subtype /Image') || objHeader.includes('/Subtype/Image')) {
      continue;
    }
    let dataStart = objStart + streamRel + 6;
    if (raw[dataStart] === '\r') dataStart += 1;
    if (raw[dataStart] === '\n') dataStart += 1;
    const endMarker = raw.indexOf('endstream', dataStart);
    if (endMarker < 0 || endMarker > objEnd) continue;

    let inflatedText: string | null = null;
    for (const trim of [0, 1, 2]) {
      const candidateEnd = endMarker - trim;
      if (candidateEnd <= dataStart) continue;
      const rawChunk = pdfBytes.slice(dataStart, candidateEnd);
      try {
        const ds = new DecompressionStream('deflate');
        const inflated = await new Response(new Blob([rawChunk]).stream().pipeThrough(ds)).arrayBuffer();
        inflatedText = decoder.decode(new Uint8Array(inflated));
        break;
      } catch {
        // Retry without PDF CR/LF immediately preceding endstream
      }
    }
    streamTextByObjId.set(objId, inflatedText ?? raw.slice(dataStart, endMarker));
  }

  const cmapByFontName = new Map<string, FontCMap>();
  for (const body of objBodyById.values()) {
    for (const ref of body.matchAll(/\/(F\d+)\s+(\d+)\s+0\s+R/g)) {
      const fontName = ref[1];
      const fontObjBody = objBodyById.get(ref[2]);
      if (!fontObjBody) continue;
      const toUniRef = fontObjBody.match(/\/ToUnicode\s+(\d+)\s+0\s+R/);
      if (!toUniRef) continue;
      const cmapStream = streamTextByObjId.get(toUniRef[1]);
      if (cmapStream && cmapStream.includes('begincmap')) {
        cmapByFontName.set(fontName, parseToUnicodeCMap(cmapStream));
      }
    }
  }

  const decodeHexWithFont = (hexRaw: string, font: FontCMap | undefined): string => {
    if (!font) return '';
    const hex = hexRaw.toUpperCase();
    const step = font.byteWidth * 2;
    let out = '';
    for (let i = 0; i + step <= hex.length; i += step) {
      out += font.map.get(hex.slice(i, i + step)) ?? '';
    }
    return out;
  };

  const decodeLiteralWithFont = (litRaw: string, font: FontCMap | undefined): string => {
    if (!font) return '';
    const bytes = decodePdfLiteralBytes(litRaw);
    let out = '';
    for (let i = 0; i + font.byteWidth <= bytes.length; i += font.byteWidth) {
      let key = '';
      for (let k = 0; k < font.byteWidth; k += 1) {
        key += bytes[i + k].toString(16).toUpperCase().padStart(2, '0');
      }
      out += font.map.get(key) ?? '';
    }
    return out;
  };

  const decodedPieces: string[] = [];
  for (const s of streamTextByObjId.values()) {
    if (!s.includes('BT') || !s.includes('Tf')) continue;
    let activeFont: FontCMap | undefined;
    const tokenRegex =
      /\/(F\d+)\s+[\d.]+\s+Tf|\[([^\]]*)\]\s*TJ|<([0-9A-Fa-f]+)>\s*Tj|\(([^()]*)\)\s*Tj|\b(?:ET|T\*)\b/g;
    let currentLine = '';
    for (const op of s.matchAll(tokenRegex)) {
      if (op[0] === 'ET' || op[0] === 'T*') {
        if (currentLine.trim()) decodedPieces.push(currentLine.trim());
        currentLine = '';
      } else if (op[1]) {
        activeFont = cmapByFontName.get(op[1]);
      } else if (op[2] !== undefined) {
        let run = '';
        for (const item of op[2].matchAll(/<([0-9A-Fa-f]+)>|\(([^()]*)\)|(-?\d+(?:\.\d+)?)/g)) {
          if (item[1]) {
            run += decodeHexWithFont(item[1], activeFont);
          } else if (item[2] !== undefined) {
            run += decodeLiteralWithFont(item[2], activeFont);
          } else if (item[3] && Number(item[3]) < -220) {
            run += ' ';
          }
        }
        currentLine += run;
      } else if (op[3]) {
        currentLine += decodeHexWithFont(op[3], activeFont);
      } else if (op[4] !== undefined) {
        currentLine += decodeLiteralWithFont(op[4], activeFont);
      }
    }
    if (currentLine.trim()) decodedPieces.push(currentLine.trim());
  }

  return {
    pageCount,
    text: decodedPieces.join(' ').replace(/\s+/g, ' ').trim(),
  };
}

test.describe('UG Enlace training mode, impact epilogue and Letter certificate generator', () => {
  test('registers UG Enlace with @ugto.mx and 4-to-6-digit NUE validation preserving leading zeros, full UG area catalog, zero modal overflow and reload persistence', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    await expect(page.getByTestId('ug-training-banner')).toBeVisible();
    await expect(page.getByTestId('ug-training-banner')).toContainText('ugto.mx/ag');
    await expect(page.getByTestId('training-progress-badge')).toContainText('0/4 expedientes acreditados');
    await expect(page.locator('select')).toHaveCount(0);

    await page.getByTestId('open-training-registration-btn').click();
    const modal = page.getByTestId('enlace-registration-modal');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Autoridad Garante');
    await expect(page.locator('select')).toHaveCount(0);

    // Check full UG structure datalist options and zero horizontal overflow inside registration modal
    const modalMetrics = await modal.evaluate((el) => {
      const form = el.querySelector<HTMLElement>('.ug-training-form')!;
      const options = [...el.querySelectorAll<HTMLOptionElement>('#ug-areas-datalist option')].map((o) => o.value);
      return {
        formHorizontalOverflow: form.scrollWidth > form.clientWidth,
        docHorizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        optionCount: options.length,
        hasAuthority: options.includes('Autoridad Garante en Materia de Transparencia y Protección de Datos Personales'),
        hasCnms: options.includes('Colegio del Nivel Medio Superior'),
        hasPatronato: options.includes('Patronato de la Universidad de Guanajuato'),
        hasCampusDivision: options.includes('División de Ciencias Sociales y Humanidades (Campus Guanajuato)'),
      };
    });
    expect(modalMetrics.formHorizontalOverflow).toBe(false);
    expect(modalMetrics.docHorizontalOverflow).toBe(false);
    expect(modalMetrics.optionCount).toBe(50);
    expect(modalMetrics.hasAuthority).toBe(true);
    expect(modalMetrics.hasCnms).toBe(true);
    expect(modalMetrics.hasPatronato).toBe(true);
    expect(modalMetrics.hasCampusDivision).toBe(true);

    // Invalid inputs show domain validation errors
    await modal.getByLabel('Nombre completo').fill('Ana');
    await modal.getByLabel('Correo institucional (@ugto.mx)').fill('ana@gmail.com');
    await modal.getByLabel('NUE (4 a 6 dígitos numéricos)').fill('EMP-12');
    await modal.getByLabel('Área o División universitaria').fill('UG');
    await modal.getByTestId('save-training-profile-btn').click();

    await expect(modal).toContainText('@ugto.mx');
    await expect(modal).toContainText('entre 4 y 6 dígitos');

    // Valid Enlace registration preserving leading zero on 5-digit NUE (02279)
    await modal.getByLabel('Nombre completo').fill('Ana Sofía Herrera Gómez');
    await modal.getByLabel('Correo institucional (@ugto.mx)').fill('as.herrera@ugto.mx');
    await modal.getByLabel('NUE (4 a 6 dígitos numéricos)').fill('02279');
    await modal.getByLabel('Área o División universitaria').fill('División de Ciencias Sociales y Humanidades (Campus Guanajuato)');
    await modal.getByTestId('save-training-profile-btn').click();

    await expect(modal).toHaveCount(0);
    const activeProfile = page.getByTestId('training-active-profile');
    await expect(activeProfile).toContainText('Ana Sofía Herrera Gómez');
    await expect(activeProfile).toContainText('NUE 02279');
    await expect(activeProfile).toContainText('as.herrera@ugto.mx');

    // Persistence across reload preserves leading zero and responsive mobile layout
    await page.reload();
    await expect(page.getByTestId('training-active-profile')).toContainText('Ana Sofía Herrera Gómez');
    await expect(page.getByTestId('training-active-profile')).toContainText('NUE 02279');

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(mobileOverflow).toBe(false);
  });

  test('blocks print button & portal in < 4/4 preview, enables official 1-page Letter certificate with Autoridad Garante credentials & QR SVG upon 4/4', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    // Register Enlace UG
    await page.getByTestId('open-training-registration-btn').click();
    const modal = page.getByTestId('enlace-registration-modal');
    await modal.getByLabel('Nombre completo').fill('Ana Sofía Herrera Gómez');
    await modal.getByLabel('Correo institucional (@ugto.mx)').fill('as.herrera@ugto.mx');
    await modal.getByLabel('NUE (4 a 6 dígitos numéricos)').fill('208415');
    await modal.getByLabel('Área o División universitaria').fill('División de Ciencias Sociales y Humanidades (Campus Guanajuato)');
    await modal.getByTestId('save-training-profile-btn').click();

    // Preview certificate before finishing 4/4 -> print button MUST be disabled + watermark visible + no print portal
    await page.getByTestId('preview-certificate-btn').click();
    const previewCert = page.getByTestId('ug-constancia-modal');
    await expect(previewCert).toBeVisible();
    await expect(previewCert).toContainText('Vista previa de Constancia UG');
    await expect(previewCert.getByTestId('certificate-blocked-notice')).toContainText('Faltan 4 de 4 expedientes');
    await expect(previewCert.getByTestId('print-certificate-btn')).toBeDisabled();
    await expect(previewCert.getByTestId('certificate-preview-watermark')).toContainText('VISTA PREVIA · SIN VALIDEZ OFICIAL');
    await expect(page.locator('.ug-constancia-print-portal')).toHaveCount(0);
    await previewCert.getByRole('button', { name: 'Cerrar' }).click();

    // Complete UG-2026-0215 and verify Impacto en la UG epilogue
    await page.getByTestId('open-case-UG-2026-0215').click();
    await page.getByRole('button', { name: 'Confirmar versión pública' }).click();
    await page.getByRole('button', { name: /Ir a Sesión del Comité UG/ }).click();
    await page.getByRole('button', { name: 'Revocar', exact: true }).click();
    await page.getByText(/Rechazar declaratoria de inexistencia y ordenar entrega directa/).click();
    await page.getByRole('button', { name: 'Emitir acuerdo del Comité UG' }).click();

    await expect(page.getByTestId('case-impact-epilogue')).toBeVisible();
    await expect(page.getByTestId('case-impact-epilogue')).toContainText('IMPACTO EN LA UG · UG-2026-0215');
    await expect(page.getByTestId('case-impact-merit')).toContainText('Sobresaliente · 100%');

    await page.getByRole('button', { name: /Volver al Banco de Expedientes/ }).click();
    await expect(page.getByTestId('training-progress-badge')).toContainText('1/4 expedientes acreditados');

    // Verify 1/4 preview still blocks print and states 3 remaining
    await page.getByTestId('preview-certificate-btn').click();
    await expect(page.getByTestId('certificate-blocked-notice')).toContainText('Faltan 3 de 4 expedientes');
    await expect(page.getByTestId('print-certificate-btn')).toBeDisabled();
    await page.getByTestId('ug-constancia-modal').getByRole('button', { name: 'Cerrar' }).click();

    // Accredit the remaining 3 cases to verify 4/4 official certificate generation
    await page.evaluate(() => {
      const key = 'defensor-garante:casebank:progress:v1';
      const current = JSON.parse(localStorage.getItem(key) || '{}');
      for (const folio of ['UG-2026-0142', 'UG-2026-0308', 'UG-2026-0419']) {
        current[folio] = {
          folio,
          status: 'COMPLETED',
          mesa2Completed: folio !== 'UG-2026-0419',
          mesa3Completed: true,
          lastSummary: 'Acreditado en simulación',
          updatedAt: '2026-12-03T12:00:00.000Z',
        };
      }
      localStorage.setItem(key, JSON.stringify(current));
    });
    await page.reload();

    await expect(page.getByTestId('training-progress-badge')).toContainText('4/4 expedientes acreditados');
    const generateBtn = page.getByTestId('generate-certificate-btn');
    await expect(generateBtn).toBeVisible();
    await generateBtn.click();

    const certModal = page.getByTestId('ug-constancia-modal');
    await expect(certModal).toBeVisible();
    await expect(certModal).toContainText('Constancia Oficial de Capacitación UG');
    await expect(certModal.getByTestId('print-certificate-btn')).toBeEnabled();
    await expect(certModal.getByTestId('certificate-preview-watermark')).toHaveCount(0);

    const sheet = certModal.getByTestId('ug-constancia-sheet');
    await expect(sheet).toContainText('AUTORIDAD GARANTE EN MATERIA DE TRANSPARENCIA Y PROTECCIÓN DE DATOS PERSONALES');
    await expect(sheet).toContainText('https://ugto.mx/ag');
    await expect(sheet).toContainText('CONSTANCIA DE CAPACITACIÓN');
    await expect(sheet).toContainText('Ana Sofía Herrera Gómez');
    await expect(sheet).toContainText('División de Ciencias Sociales y Humanidades (Campus Guanajuato)');
    // Data minimization: NUE and personal/institutional email must NOT appear on the certificate
    await expect(sheet).not.toContainText('208415');
    await expect(sheet).not.toContainText('as.herrera@ugto.mx');
    await expect(certModal.getByTestId('certificate-folio')).toContainText(/^FOLIO VERIFICABLEUG-CAP-2026-[A-Z0-9]{4}$/);
    for (const folio of ['UG-2026-0142', 'UG-2026-0215', 'UG-2026-0308', 'UG-2026-0419']) {
      await expect(sheet).toContainText(folio);
    }
    await expect(sheet).not.toContainText('Por acreditar');

    // Verify institutional Raleway font on certificate sheet
    const sheetFontFamily = await sheet.evaluate((el) => getComputedStyle(el).fontFamily);
    expect(sheetFontFamily.toLowerCase()).toContain('raleway');

    // Verify SVG QR code encodes only https://ugto.mx/ag?folio=UG-CAP-2026-XXXX (without nue)
    const qrSvg = certModal.getByTestId('certificate-qr-svg');
    await expect(qrSvg).toBeVisible();
    const qrUrl = await qrSvg.getAttribute('data-qr-url');
    expect(qrUrl).toMatch(/^https:\/\/ugto\.mx\/ag\?folio=UG-CAP-2026-[A-Z0-9]{4}$/);
    expect(qrUrl).not.toContain('nue=');
    await expect(qrSvg.locator('path')).toHaveAttribute('d', /^M/);
    await expect(sheet).toContainText('Validación institucional · Autoridad Garante UG');

    // Verify official UG background artwork loads with transparent non-duplicating CSS frame and safe framing
    const officialBgMetrics = await sheet.evaluate((el) => {
      const img = el.querySelector<HTMLImageElement>('.ug-constancia-sheet__bg');
      const frame = el.querySelector<HTMLElement>('.ug-constancia-sheet__frame')!;
      const body = el.querySelector<HTMLElement>('.ug-constancia-sheet__body')!;
      const sheetRect = el.getBoundingClientRect();
      const bodyRect = body.getBoundingClientRect();
      return {
        hasOfficialClass: el.classList.contains('is-official-bg'),
        bgComplete: Boolean(img?.complete),
        bgNaturalWidth: img?.naturalWidth ?? 0,
        bgSrc: img?.getAttribute('src') ?? '',
        frameBg: getComputedStyle(frame).backgroundColor,
        frameBorderWidth: getComputedStyle(frame).borderTopWidth,
        bodyTopRatio: (bodyRect.top - sheetRect.top) / sheetRect.height,
        bodyFitsInsideSheet: bodyRect.bottom <= sheetRect.bottom + 2,
      };
    });
    expect(officialBgMetrics.hasOfficialClass).toBe(true);
    expect(officialBgMetrics.bgComplete).toBe(true);
    expect(officialBgMetrics.bgNaturalWidth).toBe(2506);
    expect(officialBgMetrics.bgSrc).toContain('assets/constancia-ug-bg.png');
    expect(officialBgMetrics.frameBg).toBe('rgba(0, 0, 0, 0)');
    expect(officialBgMetrics.frameBorderWidth).toBe('0px');
    expect(officialBgMetrics.bodyTopRatio).toBeGreaterThanOrEqual(0.35);
    expect(officialBgMetrics.bodyFitsInsideSheet).toBe(true);

    // Verify dedicated 1-page Letter landscape print portal is mounted directly on document.body
    await expect(page.locator('.ug-constancia-print-portal .constancia-sheet')).toHaveCount(1);
    await page.emulateMedia({ media: 'print' });
    const printStyles = await page.evaluate(() => {
      const rootEl = document.querySelector<HTMLElement>('#root')!;
      const portalEl = document.querySelector<HTMLElement>('.ug-constancia-print-portal')!;
      const sheetEl = document.querySelector<HTMLElement>('.ug-constancia-print-portal .constancia-sheet')!;
      return {
        rootDisplay: getComputedStyle(rootEl).display,
        portalDisplay: getComputedStyle(portalEl).display,
        printFontFamily: getComputedStyle(sheetEl).fontFamily,
        sheetWidth: Math.round(sheetEl.getBoundingClientRect().width),
        sheetHeight: Math.round(sheetEl.getBoundingClientRect().height),
        sheetScrollHeight: sheetEl.scrollHeight,
        sheetClientHeight: sheetEl.clientHeight,
      };
    });
    expect(printStyles.rootDisplay).toBe('none');
    expect(printStyles.portalDisplay).toBe('block');
    expect(printStyles.printFontFamily.toLowerCase()).toContain('raleway');
    expect(printStyles.sheetWidth).toBeGreaterThan(1000);
    expect(printStyles.sheetHeight).toBeGreaterThan(780);
    expect(printStyles.sheetWidth).toBeGreaterThan(printStyles.sheetHeight);
    expect(printStyles.sheetScrollHeight).toBeLessThanOrEqual(printStyles.sheetClientHeight + 2);

    // Real Chromium print-to-PDF verification: exactly 1 Letter page with official background, no NUE/email
    const pdfBuffer = await page.pdf({
      format: 'Letter',
      landscape: true,
      preferCSSPageSize: true,
      printBackground: true,
    });
    const pdfMetrics = await extractChromiumPdfMetrics(pdfBuffer);
    expect(pdfMetrics.pageCount).toBe(1);
    expect(pdfMetrics.text).toContain('CONSTANCIA DE CAPACITACIÓN');
    expect(pdfMetrics.text).toContain('Ana Sofía Herrera Gómez');
    expect(pdfMetrics.text).toContain('División de Ciencias Sociales y Humanidades');
    expect(pdfMetrics.text).toContain('https://ugto.mx/ag');
    expect(pdfMetrics.text).toContain('UG-CAP-2026-');
    expect(pdfMetrics.text).not.toContain('208415');
    expect(pdfMetrics.text).not.toContain('as.herrera@ugto.mx');
  });
});
