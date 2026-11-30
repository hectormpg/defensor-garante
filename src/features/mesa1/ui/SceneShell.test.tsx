import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SceneShell } from './SceneShell';

describe('SceneShell', () => {
  it('presents one contextual scene with accessible task instruction and back navigation', () => {
    const html = renderToStaticMarkup(<SceneShell sceneId="INBOX" eyebrow="Evaluación · Golden" title="Recepción" instruction="Examina la solicitud" onBack={vi.fn()} reducedMotion>
      <article>Documento activo</article>
    </SceneShell>);
    expect(html).toContain('data-scene-id="INBOX"');
    expect(html).toContain('aria-label="Escena: Recepción"');
    expect(html).toContain('Examina la solicitud');
    expect(html).toContain('Volver a la oficina');
    expect(html).toContain('scene-shell--reduced-motion');
    expect(html).toContain('Documento activo');
  });
});
