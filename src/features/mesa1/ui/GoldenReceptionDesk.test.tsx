import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { focusAnnotationRange, GoldenReceptionDesk } from './GoldenReceptionDesk';

const emptySummary = [
  { label: 'Información solicitada', values: [] },
  { label: 'Aclaración', values: [] },
  { label: 'Competencia', values: [] },
  { label: 'Publicación', values: [] },
] as const;

function renderDesk(overrides: Partial<Parameters<typeof GoldenReceptionDesk>[0]> = {}): string {
  return renderToStaticMarkup(createElement(GoldenReceptionDesk, {
    caseLabel: 'Solicitud de contrato de servicios profesionales',
    documentContent: createElement('article', null, 'Solicitud original', createElement('aside', null, 'Notas personales')),
    formContent: createElement('form', { className: 'mesa1-task__form' }, createElement('button', { type: 'button' }, 'Opción A')),
    summary: emptySummary,
    onReturnToOffice: () => undefined,
    ...overrides,
  }));
}

it('opens with a clear document-first mission and two physical work objects, without workspace tabs', () => {
  const html = renderDesk();
  expect(html).toContain('data-testid="golden-reception-request"');
  expect(html).toContain('data-testid="golden-reception-acting-sheet"');
  expect(html).toContain('Examina la solicitud');
  expect(html).toContain('Hoja de actuación para identificar la información pedida');
  expect(html).toContain('Información solicitada');
  expect(html).toContain('Anotar valoración');
  expect(html).toContain('aria-label="Cambiar enfoque de la mesa"');
  expect(html).not.toContain('Espacios de trabajo de recepción');
  expect(html).not.toContain('Herramientas de recepción');
});

it('preserves strict mode separation: renders hint action only in Practice and omits it in Evaluation', () => {
  const practiceHtml = renderDesk({ mode: 'PRACTICE', onRequestGuidance: vi.fn(), guidance: 'Pista: revisa los montos.' });
  expect(practiceHtml).toContain('Expediente de práctica');
  expect(practiceHtml).toContain('Solicitar pista');
  expect(practiceHtml).toContain('Pista: revisa los montos.');

  const evalHtml = renderDesk({ mode: 'EVALUATION', onRequestGuidance: undefined, guidance: undefined });
  expect(evalHtml).toContain('Expediente de evaluación');
  expect(evalHtml).not.toContain('Solicitar pista');
  expect(evalHtml).not.toContain('Correcto');
  expect(evalHtml).not.toContain('Incorrecto');
});

it('shows provisional selected data, status per valuation, and a single registration path', () => {
  const html = renderDesk({
    summary: [
      { label: 'Información solicitada', values: ['Copia del contrato'] },
      { label: 'Aclaración', values: ['La solicitud permite continuar'] },
      { label: 'Competencia', values: ['Competencia completa'] },
      { label: 'Publicación', values: ['Parte de la información ya está publicada'] },
    ],
  });
  expect(html).toContain('Copia del contrato');
  expect(html).toContain('Tu selección de información solicitada está en el borrador.');
  expect(html).toContain('Revisar y registrar');
  expect(html).not.toContain('Registrar decisión');
  expect(html).not.toContain('Golden');
  expect(html).not.toContain('respuesta correcta');
});

it('presents a registered read-only acting sheet without edit or register controls', () => {
  const html = renderDesk({ submitted: true, canRegister: true, summary: emptySummary });
  expect(html).toContain('data-status="registered"');
  expect(html).toContain('>ACTUACIÓN</span><strong>REGISTRADA</strong>');
  expect(html).toContain('Solo lectura');
  expect(html).not.toContain('Anotar valoración');
  expect(html).not.toContain('class="golden-desk__review-button"');
});

it('switches mobile focus back to request and focuses/selects the quoted paragraph when locating an annotation', () => {
  const attributes = new Map<string, string>();
  const focus = vi.fn();
  const scrollIntoView = vi.fn();
  const paragraph = {
    closest: (selector: string) => (selector.includes('p') ? paragraph : null),
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    removeAttribute: (name: string) => attributes.delete(name),
    focus,
    scrollIntoView,
  };
  const textNode = { nodeType: 3, parentElement: paragraph };
  const article = { contains: (node: unknown) => node === textNode };
  const root = { querySelector: (selector: string) => (selector === '.mesa1-task__case' ? article : null) } as unknown as HTMLElement;
  const selection = { removeAllRanges: vi.fn(), addRange: vi.fn() };
  const onShowRequest = vi.fn();
  let scheduledFocus: (() => void) | undefined;
  let scheduledClear: (() => void) | undefined;
  const fakeWindow = {
    requestAnimationFrame: (callback: () => void) => { scheduledFocus = callback; return 1; },
    setTimeout: (callback: () => void) => { scheduledClear = callback; return 2; },
    clearTimeout: vi.fn(),
    getSelection: () => selection as unknown as Selection,
    matchMedia: () => ({ matches: true } as MediaQueryList),
  } as unknown as Window;
  const range = { commonAncestorContainer: textNode } as unknown as Range;

  focusAnnotationRange({ root, range, onShowRequest, win: fakeWindow });
  expect(onShowRequest).toHaveBeenCalledTimes(1);
  scheduledFocus?.();
  expect(attributes.get('tabindex')).toBe('-1');
  expect(attributes.get('data-annotation-focus')).toBe('true');
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  expect(selection.removeAllRanges).toHaveBeenCalledTimes(1);
  expect(selection.addRange).toHaveBeenCalledWith(range);
  expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'auto' });
  scheduledClear?.();
  expect(attributes.has('data-annotation-focus')).toBe(false);
  expect(attributes.has('tabindex')).toBe(false);
});
