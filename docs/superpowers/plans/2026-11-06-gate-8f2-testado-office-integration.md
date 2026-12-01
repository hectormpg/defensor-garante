# Gate 8F.2 — Integrar Testado en la oficina virtual

## Objetivo
Incorporar el ejercicio sintético de Testado como herramienta formativa contextual dentro de Mesa 1 Práctica, conservando la oficina como centro y el motor documental desacoplado. Mantenerlo fuera de las cuatro decisiones evaluables y sin efectos jurídicos o de scoring.

## Pasos
1. Añadir pruebas E2E primero: la portada ya no ofrece Testado como experiencia independiente; desde una oficina 3D y desde el fallback 2D se abre el escritorio; registrar y consultar el ejercicio; volver a la misma oficina con las etapas y el expediente intactos, manteniendo seis hotspots y cuatro etapas.
2. Integrar una ruta `TESTADO` en el estado de pantalla de `Mesa1Experience`; ofrecer el acceso contextual sólo en Práctica y usar `TestadoDesk` existente. El retorno restaura la oficina montada sin reiniciar Mesa 1.
3. Retirar la entrada raíz independiente a Testado y ajustar las pruebas de portada. No modificar `OfficeScene`, hotspots, controller, modelo de Testado, reglas ni scoring.
4. Documentar el alcance formativo y el punto futuro de conexión a expedientes reales, que permanecerá inactivo hasta que un caso validado requiera Testado.
5. Ejecutar suites unitarias y E2E, typecheck, build, diff check; verificar hash del arte maestro, historial y estado limpio. Guardar capturas reales del recorrido en `docs/audits/gate-8f2/evidence/`.
6. Crear commits enfocados y detenerse para revisión del flujo completo.

## Criterios de aceptación
- Ruta Mesa 1 Práctica → oficina → Testado sintético → registro/consulta → misma oficina.
- Testado no es una etapa del controller ni modifica decisiones, puntaje, expediente activo o progreso.
- Se conservan seis hotspots, cuatro etapas, fallback 2D, escritorio Gate 8F.1 y arte maestro.
- Cobertura E2E real en Chromium del recorrido y capturas verificables.
