import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { OfficeAudioControl, OfficeNavigationHud, type OfficeNavigationHudProps } from './OfficeNavigationHud';

const states: OfficeNavigationHudProps['states'] = {
  INBOX: { completed: false, unavailableReason: null },
  DESK: { completed: false, unavailableReason: null },
  AREA_DIRECTORY: { completed: false, unavailableReason: null },
  ARCHIVE: { completed: false, unavailableReason: null },
  LEGAL_LIBRARY: { completed: false, unavailableReason: null },
  OUTPUT: { completed: false, unavailableReason: 'Registra primero Recepción, Turnado y Búsqueda.' },
};

function renderHud(overrides: Partial<OfficeNavigationHudProps> = {}): string {
  return renderToStaticMarkup(<OfficeNavigationHud activePoint={null} states={states} onSelectPoint={vi.fn()} onOpenPoint={vi.fn()} {...overrides} />);
}

describe('OfficeNavigationHud accessible presentation', () => {
  it('keeps six named station controls with stable IDs, separate from scroll controls', () => {
    const markup = renderHud();
    expect([...markup.matchAll(/data-point-id="([^"]+)"/g)].map((match) => match[1])).toEqual(['INBOX', 'DESK', 'AREA_DIRECTORY', 'ARCHIVE', 'LEGAL_LIBRARY', 'OUTPUT']);
    expect(markup).toContain('aria-label="Estaciones de la oficina"');
    expect(markup).toContain('aria-label="Bandeja de solicitudes"');
    expect(markup).toContain('aria-label="Ver más estaciones"');
  });

  it('exposes selected station, availability and purpose in a collapsible detail', () => {
    const markup = renderHud({ activePoint: 'INBOX' });
    expect(markup).toContain('<details open=""');
    expect(markup).toContain('<summary');
    expect(markup).toContain('Estación seleccionada');
    expect(markup).toContain('Disponible');
    expect(markup).toContain('Recibir y abrir solicitudes nuevas.');
    expect(markup).toMatch(/<button[^>]*class="mesa1-office-hud__open"[^>]*>Abrir actividad/);
    expect(markup).not.toMatch(/class="mesa1-office-hud__open"[^>]*disabled/);
  });

  it('keeps blocked station selectable for explanation but disables opening its activity', () => {
    const markup = renderHud({ activePoint: 'OUTPUT' });
    expect(markup).toMatch(/data-point-id="OUTPUT"[^>]*aria-pressed="true"[^>]*data-availability="blocked"/);
    expect(markup).toContain('Registra primero Recepción, Turnado y Búsqueda.');
    expect(markup).toContain('No disponible');
    expect(markup).toMatch(/class="mesa1-office-hud__open" disabled=""/);
  });

  it('shows registration independently of selected state', () => {
    const markup = renderHud({ activePoint: 'INBOX', states: { ...states, INBOX: { completed: true, unavailableReason: null } } });
    expect(markup).toMatch(/data-point-id="INBOX"[^>]*aria-pressed="true"[^>]*data-availability="registered"/);
    expect(markup).toContain('Registrada');
  });

  it('queues opening an available station while walking and keeps blocked or coming-soon stations disabled', () => {
    const transitionMarkup = renderHud({ activePoint: 'INBOX', transition: true, queuedOpenPoint: 'INBOX' });
    expect(transitionMarkup).toMatch(/data-point-id="INBOX"[^>]*aria-disabled="true"/);
    expect(transitionMarkup).toContain('data-queued="true"');
    expect(transitionMarkup).toContain('Abrir actividad · al llegar…');
    expect(transitionMarkup).not.toMatch(/class="mesa1-office-hud__open"[^>]*disabled=""/);

    const blockedTransitionMarkup = renderHud({ activePoint: 'OUTPUT', transition: true });
    expect(blockedTransitionMarkup).toMatch(/class="mesa1-office-hud__open" disabled=""/);

    const librarySoonMarkup = renderHud({
      activePoint: 'LEGAL_LIBRARY',
      states: { ...states, LEGAL_LIBRARY: { completed: false, unavailableReason: 'Próximamente: la biblioteca normativa aún está en preparación.' } },
    });
    expect(librarySoonMarkup).toContain('Próximamente');
    expect(librarySoonMarkup).toMatch(/class="mesa1-office-hud__open" disabled=""/);
  });

  it('uses neutral Registrada ✓ and Pendiente badges without correctness cues when neutralStatus is enabled', () => {
    const evalStates: OfficeNavigationHudProps['states'] = {
      INBOX: { completed: true, unavailableReason: null },
      DESK: { completed: false, unavailableReason: null },
      AREA_DIRECTORY: { completed: false, unavailableReason: null },
      ARCHIVE: { completed: false, unavailableReason: null },
      LEGAL_LIBRARY: { completed: false, unavailableReason: null },
      OUTPUT: { completed: false, unavailableReason: null },
    };
    const pendingMarkup = renderHud({ activePoint: 'AREA_DIRECTORY', states: evalStates, neutralStatus: true });
    expect(pendingMarkup).toContain('data-neutral="true"');
    expect(pendingMarkup).toContain('Pendiente');
    expect(pendingMarkup).not.toContain('Disponible');
    expect(pendingMarkup).not.toContain('No disponible');

    const registeredMarkup = renderHud({ activePoint: 'INBOX', states: evalStates, neutralStatus: true });
    expect(registeredMarkup).toContain('Registrada ✓');
  });

  it('renders compact accessible audio mute and master volume controls', () => {
    const activeMarkup = renderToStaticMarkup(
      <OfficeAudioControl muted={false} volume={0.65} onToggleMute={vi.fn()} onVolumeChange={vi.fn()} />,
    );
    expect(activeMarkup).toContain('data-testid="office-audio-toggle"');
    expect(activeMarkup).toContain('Audio: Activo');
    expect(activeMarkup).toContain('data-testid="office-audio-volume"');
    expect(activeMarkup).toContain('value="65"');
    expect(activeMarkup).toContain('65%');

    const mutedMarkup = renderToStaticMarkup(
      <OfficeAudioControl muted volume={0.4} onToggleMute={vi.fn()} onVolumeChange={vi.fn()} />,
    );
    expect(mutedMarkup).toContain('Audio: Silencio');
    expect(mutedMarkup).toContain('disabled=""');
  });
});
