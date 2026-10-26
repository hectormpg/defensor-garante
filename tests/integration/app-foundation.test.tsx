import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import App from '../../src/app/App';

describe('foundation application shell', () => {
  it('loads the synthetic fixture and exposes session, decision, and restoration controls', () => {
    const markup = renderToStaticMarkup(<App />);

    expect(markup).toContain('Defensor Garante');
    expect(markup).toContain('Caso golden abstracto de arquitectura');
    expect(markup).toContain('Iniciar evaluación');
    expect(markup).toContain('Presentar decisión');
    expect(markup).toContain('Guardar y restaurar');
    expect(markup).toContain('Estado:');
  });
});
