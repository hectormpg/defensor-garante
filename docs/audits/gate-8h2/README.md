# Gate 8H.2 — continuidad de Recepción

Base: `4f763756e6329dbf859fbd81f5c9d53273fb9993`.

La confirmación original registra la decisión mediante el mismo controller y mantiene la transición interna a FEEDBACK. Para la Recepción documental de Práctica de remuneraciones, esa transición ahora presenta el escritorio profesional registrado, con las cuatro valoraciones en solo lectura y acceso al documento y las citas. No se añade otra confirmación ni se inicia Turnado.

«Consultar actuación» enfoca el resumen registrado; las herramientas consultan cada valoración. Las notas guardadas pueden localizar su fragmento de origen después de registrar y reabrir la actividad. Se mantienen bloqueadas sus modificaciones y se oculta el compositor durante la consulta. Su temporalidad sigue limitada al intento de Práctica y se eliminan al iniciar otro intento o recargar.

La consulta usa el identificador exacto de la actuación enviada desde INBOX. Una valoración enviada por la Mesa de expediente antes o después no crea ni sustituye el recibo de Recepción. Una prueba específica comprueba ambos casos.

Se conservan las advertencias existentes: «Sin calificación» y ausencia de reglas Mesa 1 verificadas aplicables al caso; el registro no implica validación jurídica general. No se agregan reglas ni puntuaciones. La paridad de los 224 payloads continúa cubierta por las unitarias anteriores; el controller, scoring y contenido no cambiaron. Golden y Evaluación conservan su feedback anterior y diferido.

## Validación y evidencia

Unitarias: 361 PASS. E2E: 50 PASS, puerto liberado. Typecheck y build: PASS. La batería completa se registra en [final-e2e.log](final-e2e.log). La revisión independiente detectó el riesgo de confundir registros de Mesa y Recepción; se corrigió fijando el ID del envío desde INBOX y se verificó con E2E. La revisión final no encontró defectos críticos o importantes.

Capturas reales en `evidence/`, para escritorio 1440 y móvil 390 px:

1. `01-office-*`: oficina inicial.
2. `02-draft-*`: selección documental, nota y cuatro valoraciones.
3. `03-confirmation-*`: confirmación única.
4. `04-registered-*`: cierre integrado y resumen en solo lectura.
5. `05-source-consultation-*`: consulta del fragmento original después del registro.
6. `06-office-return-*`: regreso con Recepción completada y Turnado disponible.
7. `07-reopened-*`: reapertura de la actuación registrada.

Las capturas históricas de Gate 8H.1 se redirigen a resultados por prueba, conservando los originales. Las 20 capturas modificadas preexistentes de Gate 8F.2 permanecen sin tocar ni incluirse en estos commits.

## Integridad

`integrity-baseline.json` registra 453 archivos protegidos: oficina/HUD, arte maestro, controller, dominio, Testado, Case Bank, Knowledge Bundles, scoring, protocolo Gate 8D y auditorías históricas. Las cinco piezas de presentación intervenidas están excluidas del cotejo binario y se revisan mediante diff y pruebas.

```powershell
node docs/audits/gate-8h2/verify-integrity.mjs
```

Para jugar: `npm run dev -- --host 127.0.0.1 --port 4173`, abrir `http://127.0.0.1:4173/?mesa1Seed=4242`, iniciar Práctica y abrir Recepción. La aprobación humana permanece PENDING. Las pruebas usan Chromium, no sustituyen lectores de pantalla ni dispositivos físicos.

```text
GATE_8H2=PASS
RECEPTION_ROUNDTRIP=PASS
DOCUMENT_DECISION_LINK=PASS
RESULT_VISUAL_CONTINUITY=PASS
EVALUATION_INTEGRITY=PASS
OFFICE_INTEGRITY=PASS
HUMAN_GAMEPLAY_APPROVAL=PENDING
```
