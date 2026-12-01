# Gate 8N-A — NOMINA Full Process Practice

## Resultado de la vertical slice

Se añadió un acceso experimental reproducible a `NOMINA_FULL_PROCESS_PRACTICE_V1` mediante un intento Practice normal de un único slot NOMINA 2/C2. La variante se construye por una factoría experimental separada y no forma parte del roster habitual. No se cambió la elegibilidad de Golden, Foundation o Triplex.

El recorrido implementado termina al registrar Búsqueda:

1. Recepción extrae Objeto, Periodo y Modalidad de la solicitud ficticia.
2. Turnado consulta fichas de áreas ficticias, conserva las asignaciones elegidas y construye el documento con citas y procedencia de Recepción.
3. Búsqueda recibe solo las áreas registradas en Turnado. Las carpetas se abren durante la misión; se consultan y comparan dos constancias ficticias.
4. La persona fija una cita, conserva su procedencia, la clasifica como hecho expreso, lectura propia o pendiente y prepara una de las decisiones existentes.
5. La revisión registra exclusivamente `assessment`, `searchGapIds` y `requestedAction`. Los hallazgos de la bandeja son temporales. El recibo final es de solo lectura.

La constancia de pagos informa totales por mes, pero no el desglose por concepto. La constancia del archivo cita una entrada cuyo contenido no incluye y cuya ubicación figura como pendiente. No se interpreta el espacio vacío como inexistencia de información. Ambas constancias se descubren únicamente en Búsqueda y solo se muestran si el área correspondiente fue turnada.

## Capturas

Capturas creadas por el E2E en escritorio (`desktop`) y móvil (`mobile`):

- `00-recepcion-inicial-*`: estado inicial.
- `01-recepcion-ficha-extraida-*`: ficha de Recepción construida con citas.
- `02-turnado-borrador-*`: directorio y documento de Turnado.
- `03-busqueda-comparacion-*`: comparación de las dos constancias.
- `04-hallazgo-con-procedencia-*`: cita y procedencia en la bandeja de hallazgos.
- `05-busqueda-hallazgos-mobile.png`: hallazgo móvil previo a revisión.
- `06-busqueda-revision-*`: borrador y decisión que se registrará.
- `07-expediente-con-busqueda-registrada-*`: expediente posterior al registro.
- `00a-busqueda-inicial-movil.png` y `03a-busqueda-inicial-desktop.png`: entrada a Búsqueda antes de abrir constancias.

Los archivos están junto a este informe. Los rastros E2E también están aislados en `e2e-results/`; no se escribieron capturas de gates anteriores.

## Verificación ejecutada

- `npm test`: **70 archivos, 382 pruebas aprobadas**.
- `npm run typecheck`: aprobado.
- `npm run build`: aprobado.
- E2E focalizado más regresiones de Práctica y Evaluación: **9 pruebas aprobadas**, incluyendo los dos viewports de la nueva misión, el recorrido estándar completo de Práctica y la selección de Evaluación.

Comando E2E:

```sh
npm run test:e2e -- tests/e2e/nomina-full-process-search.spec.ts tests/e2e/mesa1-practice.spec.ts tests/e2e/mesa1-evaluation.spec.ts --workers=1 --output=docs/audits/gate-8n-a-nomina-full-process/e2e-results
```

## Límites y estado

- El controller y los contratos de decisión no se ampliaron. No se guardan citas ni apuntes temporales.
- No se introdujeron fuentes verificadas, respuestas institucionales ni conclusiones jurídicas.
- Salida no se implementó en esta misión. La escena no envía documentos a áreas reales.
- No se modificó el arte maestro de la oficina 3D.
- El E2E demuestra continuidad funcional; no demuestra comprensión o diversión. Requiere revisión humana.

`HUMAN_GAMEPLAY_APPROVAL=PENDING`
