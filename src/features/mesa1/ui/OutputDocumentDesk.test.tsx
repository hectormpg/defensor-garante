import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { OutputDocumentDesk } from './OutputDocumentDesk';

describe('OutputDocumentDesk', () => {
  it('frames the available decision as a reviewable document without implying a real dispatch', () => {
    const html = renderToStaticMarkup(<OutputDocumentDesk mode="EVALUATION" title="Servicios profesionales" submitted={false} outcomeLabel="Continuar a Mesa 2" onReturnToOffice={vi.fn()}>
      <form><button type="submit">Registrar salida</button></form>
    </OutputDocumentDesk>);
    expect(html).toContain('data-testid="output-document-desk"');
    expect(html).toContain('Hoja de preparación de salida');
    expect(html).toContain('aria-label="Enfoque de trabajo"');
    expect(html).toContain('Hoja de actuación');
    expect(html).toContain('Continuar a Mesa 2');
    expect(html).toContain('Este registro conserva la decisión del expediente; no representa un envío o notificación.');
  });
});
