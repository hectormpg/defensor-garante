import { payroll } from './payroll';
export interface TestadoState {
 readonly marked: readonly string[];
 readonly history: readonly (readonly string[])[];
 readonly record: { readonly marked: readonly string[]; readonly registeredAt: string } | null;
}
export const initialState = (): TestadoState => ({ marked: [], history: [], record: null });
export function intervene(state: TestadoState, ids: readonly string[]): TestadoState {
 if (state.record) return state;
 if (ids.some(id => !payroll.some(field => field.id === id))) throw new Error('Unknown field');
 const marked = new Set(state.marked);
 for (const id of new Set(ids)) { if (marked.has(id)) marked.delete(id); else marked.add(id); }
 return { ...state, marked: [...marked], history: [...state.history, state.marked] };
}
export function undo(state: TestadoState): TestadoState {
 if (state.record || !state.history.length) return state;
 return { ...state, marked: state.history.at(-1)!, history: state.history.slice(0,-1) };
}
export function register(state: TestadoState): TestadoState {
 if (state.record) return state;
 return Object.freeze({ ...state, record: Object.freeze({ marked: Object.freeze([...state.marked]), registeredAt: new Date().toISOString() }) });
}
