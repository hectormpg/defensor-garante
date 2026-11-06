# Gate 8G — HUD flotante de la oficina virtual

## Objetivo
La oficina 3D es el centro de Mesa 1. Trasladar la navegación por seis estaciones a una cinta HUD de una sola línea, dentro del viewport, para que el diorama y el avatar sigan llevando la atención.

## Diseño aprobado
- Cinta superior compacta con icono y nombre breve de cada estación existente. En móvil conserva una sola fila y permite desplazamiento horizontal interno.
- Al elegir una estación, su control queda seleccionado y aparece un panel contextual discreto con nombre, estado real, motivo de bloqueo si aplica, propósito de la actividad y acción para abrirla.
- Seleccionar una estación no abre por sí mismo la tarea. En 3D, el HUD y el mueble pasan por el mismo tránsito dirigido del avatar y la cámara; después, `Abrir actividad` usa las restricciones existentes del modo/controller. En fallback 2D, la misma selección y acción funcionan de forma inmediata.
- Los puntos bloqueados permanecen seleccionables como destino para mostrar por qué están bloqueados; su acción de apertura permanece deshabilitada. No se muestran respuestas ni criterios jurídicos.
- El acceso a Testado sigue contextual a Práctica y fuera del HUD de seis estaciones.

## Alternativas consideradas
- **A — Cinta superior flotante (aprobada por la persona usuaria):** protege el avatar y los muebles principales; admite scroll horizontal en móvil. El panel contextual aparece solo después de seleccionar.
- **B — Barra inferior:** facilita el alcance con el pulgar, pero tapa más al avatar y objetos en primer plano, especialmente en la cámara dirigida.
- **C — Reemplazar los hotspots 3D por controles HUD:** reduce la duplicación visual, pero elimina la selección directa de muebles y contradice el objetivo de conservar los seis hotspots.

## Estructura de interacción
- `OfficeNavigationHud` representa la presentación y emite selección/acción usando los IDs actuales `INBOX`, `DESK`, `AREA_DIRECTORY`, `ARCHIVE`, `LEGAL_LIBRARY`, `OUTPUT`.
- `OfficeScene` comparte la selección del HUD con los hotspots existentes y mantiene su programador de transición de 520 ms. `activePoint` continúa siendo el estado seleccionado existente; no se crea controller ni progreso paralelo.
- `Mesa1Experience` proporciona el estado de disponibilidad/completado y la acción que abre la actividad aplicando `getMesa1StationUnavailableReason`, reglas actuales de salida y modo.
- `FallbackOffice` presenta el mismo HUD, sin requerir Canvas/WebGL ni animación.

## Alcance y restricciones
No cambiar geometría, posiciones, iluminación, avatar, cámara, poses, IDs, controller, scoring, Case Bank, Knowledge Bundles, Testado, persistencia ni reglas de dominio. No cambiar las cuatro etapas de progreso ni crear una séptima estación. El HUD utilizará la paleta institucional existente, controles semánticos, objetivos táctiles y foco visible.

## Verificación visual y funcional
Capturas Chromium de oficina inicial, estación disponible seleccionada, estación bloqueada, apertura por HUD, selección de mueble, acceso a Testado/retorno y fallback 2D; incluir escritorio y móvil. E2E comprobará seis estaciones, selección y apertura separadas, transición dirigida, razones de bloqueo, retorno desde tareas, ausencia de desbordamiento horizontal en móvil y ausencia de Testado en Evaluación. Las capturas apoyan la revisión automatizada; la aprobación artística humana queda pendiente.
