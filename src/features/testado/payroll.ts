// Synthetic display fields only, from AI Studio a466231 payrollCase. No historical rules imported.
export interface PayrollField { readonly id: string; readonly label: string; readonly value: string; readonly kind: "text" | "image"; }
export const payroll: readonly PayrollField[] = Object.freeze([
  {
    "id": "nom_nombre",
    "label": "Nombre del servidor público",
    "value": "JUAN CARLOS RAMÍREZ LÓPEZ",
    "kind": "text"
  },
  {
    "id": "nom_cargo",
    "label": "Cargo",
    "value": "Director de Adquisiciones y Recursos Materiales",
    "kind": "text"
  },
  {
    "id": "nom_rfc",
    "label": "RFC",
    "value": "RALJ840512-AB3",
    "kind": "text"
  },
  {
    "id": "nom_curp",
    "label": "CURP",
    "value": "RALJ840512HGTMNX04",
    "kind": "text"
  },
  {
    "id": "nom_empleado",
    "label": "Número de empleado / usuario institucional",
    "value": "EMP-04512",
    "kind": "text"
  },
  {
    "id": "nom_cuenta",
    "label": "Cuenta bancaria / CLABE",
    "value": "012180015987461230",
    "kind": "text"
  },
  {
    "id": "nom_sueldo",
    "label": "Sueldo base",
    "value": "$18,500.00",
    "kind": "text"
  },
  {
    "id": "nom_compensacion",
    "label": "Compensación garantizada",
    "value": "$22,300.00",
    "kind": "text"
  },
  {
    "id": "nom_isr",
    "label": "Deducción ISR",
    "value": "-$6,850.00",
    "kind": "text"
  },
  {
    "id": "nom_prestamo",
    "label": "Deducción préstamo personal",
    "value": "-$4,500.00",
    "kind": "text"
  },
  {
    "id": "nom_neto",
    "label": "Total neto",
    "value": "$29,450.00",
    "kind": "text"
  },
  {
    "id": "nom_firma",
    "label": "Firma del servidor público",
    "value": "J. C. Ramírez L.",
    "kind": "image"
  }
].map(field => Object.freeze(field as PayrollField)));
