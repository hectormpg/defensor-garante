# Defensor Garante — Art Direction / Game UX Bible v1

Estado: contrato v1. La actividad profesional es el juego.

## Identidad

Realismo 3D estilizado institucional. Evitar fotorealismo, caricatura infantil low-poly, cyberpunk y mezcla de asset-store. La experiencia tampoco adopta dashboard SaaS, sistema administrativo, LMS de preguntas ni navegación de videojuego 3D tradicional.

Azul UG #0A263D, amarillo UG #FFD300 y oro #8C6E39; complementar con papel cálido #FFFEFA y neutro #F4F2EC. Selección azul con texto blanco y acento amarillo; foco claramente visible. Pendiente/Respondido comunica presencia de decisión, jamás corrección.

## Oficina y cámara

La referencia visual canónica de la oficina aprobada es [`docs/art/reference/defensor-garante-office-v1.png`](../art/reference/defensor-garante-office-v1.png), ID `DG-OFFICE-ART-LOCK-001`, SHA-256 `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`. Está congelada: no modificarla, regenerarla ni sustituirla. Su contrato visual está en [`docs/specs/2026-11-03-defensor-art-lock-office-v1.md`](2026-11-03-defensor-art-lock-office-v1.md). Los emblemas ilustrativos de la referencia no son activos institucionales autorizados.

Habitación compacta, elegante y funcional, inventada; no reproducir edificios reales UG. Cinco o seis puntos interactivos y poco espacio muerto. Cámara prefijada/asistida, movimientos cortos y transiciones dirigidas; sin cámara libre, WASD, orbit controls ni character controller.

Objeto seleccionado → respuesta visual sutil → transición breve → tarea. Sin halos constantes, iconos flotantes por toda la escena ni toolbar permanente. Respetar reduced motion y fallback 2D funcionalmente equivalente. En esta fase conservar OfficeScene y las animaciones actuales.

## Avatar

Genérico, presentación hombre/mujer, vestimenta profesional contemporánea y neutra; coherente con materiales y escala del entorno. Idle y Walk; interacción genérica sólo si aporta información. Sin locomoción libre ni físicas.

## Tareas

Composición editorial institucional: expediente y evidencia relevante arriba, tarjetas grandes y legibles, grupos explícitos, pista en Practice y acción de registro. Conservar regreso a oficina y continuidad de expediente. Button semántico, aria-pressed, teclado, foco y disabled. Single reemplaza; multi activa/desactiva. Ninguna elección se evalúa por label o posición. No estados Correcto/Incorrecto/Listo antes del feedback permitido.

La oficina une decisiones profesionales y consecuencias; no encadenar cuatro formularios. Feedback de Practice permite corregir según reglas existentes. Evaluation mantiene silencio sobre corrección hasta cierre y bloquea el intento presentado.

## Pipeline futuro

Blender → glTF/GLB → glTF Transform/gltfjsx → R3F. glTF/GLB es el formato runtime preferido. Considerar Meshopt, redimensionado de texturas, WebP y KTX2 cuando medición lo justifique. No esperar assets finales para validar el sistema de juego.

WebGL continúa. Registrar el chunk >500 KB para optimización futura; no optimizar sin medición. Theatre.js, Howler.js y audio quedan diferidos. Triplex se evalúa en worktree separado sólo con baseline golden verde. No crear skills definitivas hasta demostrar y aprobar el slice.
