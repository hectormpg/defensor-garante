# Gate 8G — Implementación del HUD flotante de oficina

## Goal
Integrar una cinta HUD de una línea y un panel contextual compacto en oficina 3D y fallback 2D, conservando los seis IDs, transiciones dirigidas, disponibilidad del controller, Testado contextual y escena artística intacta.

## Plan

### Task 1 — Contrato HUD y cobertura de unidad (RED → GREEN)
- Crear pruebas para seis estaciones, nombres y selección accesibles; selección independiente de apertura; estado disponible/bloqueado/completado; propósito/motivo visible sin respuestas; acción bloqueada cuando corresponda; navegación horizontal en una sola fila; ruta equivalente de fallback.
- Crear `OfficeNavigationHud` con iconos SVG inline consistentes, controles semánticos, foco visible, resumen contextual sólo al seleccionar, etiqueta de estado y acción explícita.
- Confirmar que las pruebas nuevas fallan antes de la implementación.

### Task 2 — Compartir selección en 3D y 2D
- Trasladar la cinta al interior del viewport 3D y del plano 2D sin alterar Canvas, geometría, luces, avatar, cámara, poses ni coordenadas de hotspots.
- En 3D, HUD y hotspot llaman al mismo selector y scheduler de 520 ms; destinos bloqueados siguen seleccionables para explicar el bloqueo.
- En 2D, seleccionar no depende de transición/animación.
- Separar selección de apertura en `Mesa1Experience`; revalidar disponibilidad en la acción abrir con la función existente y enrutar sólo actividad permitida.
- Conservar acceso contextual a Testado fuera de la cinta.

### Task 3 — Estilo y verificación responsive
- Sustituir la grilla inferior por el overlay HUD compacto usando variables de paleta existentes.
- Asegurar una fila, scroll horizontal contenido en móvil, sin desbordamiento de página; comprobar área visible del avatar/muebles.
- Actualizar unit/E2E impactados para distinguir seleccionar de abrir, verificar seis controles, bloqueos, 3D, fallback, Testado y retorno.
- Capturar Chromium real de escritorio y móvil para estados inicial, disponible, abierto, mueble, bloqueado, Testado/retorno y fallback.

### Task 4 — Regresión y cierre
- Revisar visualmente capturas de escritorio/móvil; ejecutar detector de Impeccable una vez sobre archivos UI modificados y resolver hallazgos pertinentes en una ronda acotada.
- Ejecutar `npm test`, `npm run typecheck`, `npm run build`, `npm run test:e2e`, `git diff --check`.
- Verificar SHA-256 de `DG-OFFICE-ART-LOCK-001` y ausencia de diffs en arte/escena protegida.
- Revisar diff, crear commits pequeños enfocados y reportar HEAD, capturas, limitaciones y aprobación visual humana pendiente.

## Review Focus
- Ningún cambio de arte, geometría, cámara, avatar, hotspots, dominio, controller, scoring o Testado.
- Los seis destinos existen siempre; bloqueos informan disponibilidad sin exponer respuestas.
- Navegar desde HUD o mueble cambia el mismo `activePoint` y conserva transición dirigida.
- Abrir requiere acción explícita y aplica las guardas vigentes.
- Accesibilidad teclado, nombres, estado presionado, foco y scroll táctil.
- En móvil hay una sola fila desplazable y la página no adquiere overflow horizontal.
- Las capturas son del navegador real y no mockups.
