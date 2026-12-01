import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { TaskWorkspace } from './TaskWorkspace';

function renderWorkspace(pointId: 'INBOX' | 'DESK' | 'AREA_DIRECTORY' | 'ARCHIVE' | 'LEGAL_LIBRARY' | 'OUTPUT'): string {
  return renderToStaticMarkup(
    <TaskWorkspace pointId={pointId} title="Tarea" draft={{}} onReturnToOffice={vi.fn()}>
      <p>Formulario</p>
    </TaskWorkspace>,
  );
}

describe('TaskWorkspace', () => {
  it.each([
    ['INBOX', 'Recepción'],
    ['AREA_DIRECTORY', 'Turnado'],
    ['ARCHIVE', 'Búsqueda'],
    ['OUTPUT', 'Salida'],
  ] as const)('shows the defined workflow stage for %s', (pointId, stage) => {
    expect(renderWorkspace(pointId)).toMatch(new RegExp(`Etapa actual: <strong>${stage}</strong>`));
  });

  it('does not infer a workflow stage from the DESK point that shares the reception task', () => {
    expect(renderWorkspace('DESK')).not.toContain('Etapa actual:');
  });
});
