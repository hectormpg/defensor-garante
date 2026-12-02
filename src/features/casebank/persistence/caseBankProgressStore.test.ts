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
});
