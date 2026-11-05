import { describe, expect, it } from 'vitest';
import { initialState, intervene, undo, register } from './state';
import { payroll } from './payroll';
describe('Testado formative state', () => {
 it('changes each field once, supports multiple fields and undo', () => {
  const s = intervene(initialState(), ['nom_rfc', 'nom_rfc', 'nom_curp']);
  expect(s.marked).toEqual(['nom_rfc','nom_curp']);
  expect(undo(s).marked).toEqual([]);
 });
 it('reverses a mark without changing source text', () => {
  const original = JSON.stringify(payroll);
  expect(intervene(intervene(initialState(), ['nom_rfc']), ['nom_rfc']).marked).toEqual([]);
  expect(JSON.stringify(payroll)).toBe(original);
 });
 it('rejects unknown fields and freezes the submitted snapshot', () => {
  const s = register(intervene(initialState(), ['nom_rfc']));
  expect(intervene(s, ['nom_curp'])).toBe(s);
  expect(undo(s)).toBe(s);
  expect(s.record?.marked).toEqual(['nom_rfc']);
  expect(() => intervene(initialState(), ['unknown'])).toThrow();
 });
 it('has image support and contains no expected answers or historical rules', () => {
  expect(payroll.some(f => f.kind === 'image')).toBe(true);
  expect(JSON.stringify(payroll)).not.toMatch(/ruleId|isCorrect|legalBasis|expected|clue/);
 });
});
