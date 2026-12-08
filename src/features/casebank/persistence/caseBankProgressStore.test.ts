import { describe, expect, it } from 'vitest';
import { createCaseBankProgressStore } from './caseBankProgressStore';

function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(key: string) {
      return data.get(key) ?? null;
    },
    key(index: number) {
      return [...data.keys()][index] ?? null;
    },
    removeItem(key: string) {
      data.delete(key);
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
  };
}

describe('caseBankProgressStore', () => {
  it('tracks longitudinal case progress and completes UG-2026-0215 in Mesa 2 while keeping 0142/0308 open until Mesa 3', () => {
    const store = createCaseBankProgressStore(createMemoryStorage());

    expect(store.getCaseProgress('UG-2026-0215').status).toBe('NOT_STARTED');

    store.markStarted('UG-2026-0215');
    expect(store.getCaseProgress('UG-2026-0215').status).toBe('IN_PROGRESS');

    store.markMesa2Completed('UG-2026-0215', 'Revocada declaratoria de inexistencia · Entrega directa ordenada');
    expect(store.getCaseProgress('UG-2026-0215')).toMatchObject({
      status: 'COMPLETED',
      mesa2Completed: true,
      mesa3Completed: false,
    });

    store.markMesa2Completed('UG-2026-0308', 'Revocada reserva por excepción absoluta de corrupción');
    expect(store.getCaseProgress('UG-2026-0308')).toMatchObject({
      status: 'IN_PROGRESS',
      mesa2Completed: true,
      mesa3Completed: false,
    });

    store.markMesa3Completed('UG-2026-0308', 'Requerimiento al superior jerárquico emitido');
    expect(store.getCaseProgress('UG-2026-0308')).toMatchObject({
      status: 'COMPLETED',
      mesa2Completed: true,
      mesa3Completed: true,
    });

    store.resetCase('UG-2026-0308');
    expect(store.getCaseProgress('UG-2026-0308').status).toBe('NOT_STARTED');
  });

  it('persists accumulated Mesa 1 -> Mesa 2 -> Mesa 3 deliverables across reload hydration', () => {
    const storage = createMemoryStorage();
    const store1 = createCaseBankProgressStore(storage);

    store1.markMesa1Completed(
      'UG-2026-0142',
      {
        folioRecepcion: 'UT-UG/REM-2026/0142',
        unidadesTurnadas: ['rh-ug', 'organo-interno-control-ug'],
        resultadoBusqueda: 'La evidencia permite continuar',
        sentidoSalida: 'Continuar a análisis de Mesa 2',
        dictamen: 'Conforme a criterios normativos UG · Práctica Mesa 1',
        completedAt: '2026-12-08T10:00:00.000Z',
      },
      'Mesa 1 cerrada',
    );
    expect(store1.getCaseProgress('UG-2026-0142')).toMatchObject({
      status: 'IN_PROGRESS',
      mesa1Completed: true,
      mesa2Completed: false,
      mesa3Completed: false,
    });

    store1.markMesa2Completed('UG-2026-0142', 'Modificada · 100% testado', {
      sentidoComite: 'Modificada',
      accuracyPercent: 100,
      redactionSummary: '5 bloques aplicados · 0 subtestados · 0 sobretestados',
      blocksAppliedCount: 5,
      actaSummary: 'COMITÉ DE TRANSPARENCIA UG · MODIFICADA',
      completedAt: '2026-12-08T10:05:00.000Z',
    });
    expect(store1.getCaseProgress('UG-2026-0142')).toMatchObject({
      status: 'IN_PROGRESS',
      mesa1Completed: true,
      mesa2Completed: true,
      mesa3Completed: false,
    });

    store1.markMesa3Completed('UG-2026-0142', 'RESOLUCIÓN VINCULANTE · MODIFICAR', {
      admisibilidad: 'Admitido a estudio de fondo',
      sentidoResolucion: 'MODIFICAR',
      medidasCumplimiento: 'COMPLIED_ARCHIVED',
      dictamenFinal: 'Cumplimiento verificado · Expediente archivado',
      completedAt: '2026-12-08T10:10:00.000Z',
    });

    const store2 = createCaseBankProgressStore(storage);
    const hydrated = store2.getCaseProgress('UG-2026-0142');
    expect(hydrated.status).toBe('COMPLETED');
    expect(hydrated.mesa1Deliverable?.folioRecepcion).toBe('UT-UG/REM-2026/0142');
    expect(hydrated.mesa2Deliverable?.sentidoComite).toBe('Modificada');
    expect(hydrated.mesa3Deliverable?.sentidoResolucion).toBe('MODIFICAR');
  });
});
