# Gate de consolidación visual y continuidad: alcance

## Intención

Consolidar únicamente la continuidad de oficina y la mesa de Recepción Golden que ya existen. La escena debe conducir el foco a la próxima estación realmente disponible y presentar Recepción como un espacio documental de trabajo, no como una página larga. La lógica actual de Recepción y sus decisiones permanecen iguales.

## Hallazgos previos

- `Mesa1Experience.tsx` deriva los estados registrados/disponibles del controller, pero después de registrar en Evaluación conserva el `activePoint` anterior. El progreso puede destacar Turnado mientras cámara, personaje y HUD siguen en Recepción.
- `OfficeScene.tsx` carga dentro de `Suspense`; sus capturas existentes esperan el HUD, no el primer fotograma WebGL. Cuando WebGL falla o no está disponible, se presenta `FallbackOffice`; capturas previas incluyen esa vista simplificada, sin mobiliario/figura del diorama 3D.
- `GoldenReceptionDesk.tsx` envuelve la tarea Golden existente. Sus controles y decisiones son reutilizables, pero `goldenReception.css` apila papel, herramientas y actuación en una columna y deja el área total de escena como desplazamiento.
- Las referencias aprobadas muestran cuatro objetivos de composición: entrada de misión, mesa de Recepción, oficina con estación activa y mesa de revisión. Se reutilizará su jerarquía/materialidad en CSS/React; los archivos de referencia no se modificarán ni se usarán como fondos.

## Alcance

1. Al volver a oficina después de registrar una actuación, seleccionar el primer siguiente destino permitido por el estado que ya registró el controller. Si se vuelve de una consulta sin registrar, conservar la estación elegida expresamente.
2. Hacer que instrucción contextual, progreso, HUD/cámara y destino activo se deriven coherentemente del mismo siguiente paso.
3. Recomponer `GoldenReceptionDesk` como superficie física con documento y carpeta a un lado, ficha de actuación al otro, zonas de foco y desplazamiento interno. Mantener los mismos botones, formularios, payloads, confirmación irreversible, ayudas y datos. Adaptar móvil como vistas enfocadas con blancos táctiles accesibles.
4. Añadir una señal de primer fotograma a `OfficeScene` para sincronizar E2E/capturas. No cambiar geometría, materiales, cámara, avatar ni hotspots del arte maestro.
5. Capturar evidencia en una carpeta nueva, tras comprobar `data-office-render-state=ready`, la presencia del canvas y revisión visual del escenario, mobiliario, personaje y hotspots. Si el navegador no soporta WebGL, documentar la limitación y no etiquetar el fallback como captura 3D.

## Fuera de alcance y protecciones

No crear escenas, casos, etapas o reglas. No cambiar controller, scoring, Case Bank, persistencia, opciones de decisión, evaluación diferida, Testado ni Evaluación. No modificar el arte maestro de oficina 3D. No rediseñar Turnado, Búsqueda, Salida ni Mesa 2. No sobrescribir ni reconstruir evidencias históricas. No declarar aprobación humana.

## Enfoques considerados

- Colocar las referencias como fondos: se descarta porque no produciría controles reales y violaría la dirección aprobada.
- Reconstruir la oficina 3D o el flujo entero: se descarta por riesgo al arte bloqueado y al contrato.
- Reutilizar la mesa Golden y el diorama actuales, con cambios acotados de composición, derivación del foco y sincronización de captura: elegido porque corrige los síntomas observados sin sustituir lógica ni arte.

## Criterios de verificación

- Pruebas de que un registro avanza el foco al siguiente punto disponible; volver de consulta a un punto previo no lo reemplaza.
- Prueba de que el progreso y el punto activo no se contradicen.
- Pruebas Golden de opciones, registro, bloqueo/lectura y progreso sin retroalimentación anticipada.
- E2E de Recepción completa en desktop y móvil, con revisión y registro.
- Capturas de oficina únicamente tras el primer fotograma 3D; comparación lado a lado con las cuatro referencias.
- Unitarias, typecheck, build y regresiones Golden/Práctica. `HUMAN_GAMEPLAY_APPROVAL=PENDING`.
