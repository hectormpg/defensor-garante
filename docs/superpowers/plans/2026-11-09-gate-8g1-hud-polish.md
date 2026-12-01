# Gate 8G.1 — plan de ejecución

**Objetivo:** pulir el HUD y la experiencia móvil de la oficina existente.
**Especificación:** solicitud Gate 8G.1 del usuario; base `96420e13c7be265b8b8350004631e4eb2304d171`.
**Arquitectura:** cambios de presentación en OfficeNavigationHud, Mesa1Experience y mesa1.css. Se consume el progreso existente sin cambiar controller, scoring, Case Bank, escena ni Testado.
**Ejecución:** en este worktree, revisión humana al terminar; sin publicación ni integración.

## Decisiones

- Mantener colores, tipografía, escena y seis IDs del Gate 8G.
- Etapa actual = primera etapa pendiente disponible; selección de estación independiente.
- Cuatro etapas con nombres y estados breves; motivos completos de bloqueo en contexto.
- Fila táctil con flechas que indican contenido fuera de vista, scroll de selección y foco sin desplazar la página.
- Detalle contextual nativo contraíble; conserva selección y estado; cambia de estación con detalle abierto.
- Deshabilitados legibles y diferenciados sin cambiar las condiciones de habilitación.
- Capturas nuevas en gate-8g1; redirigir capturas históricas de E2E a test-results para evitar sobrescritura.

## Tareas

- [x] 1. Registrar hashes de las 20 capturas preexistentes, master, Gate 8D y código protegido. Confirmar unitarias base. Añadir E2E que reproduzcan scroll ausente, estado de etapa ligado a selección y falta de contracción; observar fallo.
- [x] 2. Implementar scroll con ResizeObserver, flechas y revelado de selección/foco, panel contraíble y bloqueo explícito. Compactar encabezado y progreso móvil. Verificar las nuevas E2E y las unitarias.
- [x] 3. Ejecutar unitarias, E2E completas, typecheck y build; inspeccionar capturas reales desktop/móvil, corregir defectos en una pasada si procede. Comparar hashes y diff, documentar evidencia y resultados, hacer commits y detenerse para revisión.

## Revisión

Comprobar extremos del scroll, cambio de tamaño, foco sin selección, selección por mueble fuera de vista, transición 3D, retorno desde actividad/Testado, fallback 2D, móvil 320/390 y escritorio 1366/1440. La aprobación visual humana permanece PENDING.
