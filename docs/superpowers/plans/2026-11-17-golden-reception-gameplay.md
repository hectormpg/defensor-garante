# Gate de jugabilidad de Recepción — plan

> Implementación acotada al worktree autorizado; preservar cambios preexistentes y crear evidencia en directorio único.

**Meta:** mesa de dos objetos, orientación progresiva, hoja local editable y registro final intacto.
**Diseño:** `docs/superpowers/specs/2026-11-17-golden-reception-gameplay-design.md`.

## 1. Contrato de interacción y pruebas

- [x] Añadir pruebas de presentación que exijan Solicitud + Hoja visibles, sin pestañas técnicas, con misión breve y progreso.
- [x] Añadir E2E para anotación, avance, rectificación que invalida anotación, reanotación, revisión editable e inmutabilidad tras registro.
- [x] Ejecutar pruebas en rojo antes de implementar.

## 2. Mesa y hoja de actuación

- [x] Reorganizar `TaskWorkspace` Golden en solicitud física y hoja-portapapeles; mantener el formulario y las opciones actuales.
- [x] Añadir guía dependiente de la valoración activa y avance local, con foco al siguiente paso.
- [x] Eliminar duplicados de navegación y acción de registro; mantener el diálogo de confirmación irreversible.
- [x] Integrar notas dentro de la solicitud y selector táctil Solicitud/Hoja para móvil.
- [x] Cambiar «Golden» por lenguaje de producto en los textos visibles del recorrido.

## 3. Evidencia y verificación

- [x] Capturar escenas de escritorio y móvil: inicio, primera valoración, paso anotado, corrección, revisión, registro y oficina con Turnado activo.
- [x] Guardar la nueva corrida en carpeta única y verificar SHA-256 sin tocar las capturas previas ni las cuatro referencias.
- [x] Ejecutar regresiones Golden Evaluación y Práctica, unitarias, typecheck y build.
- [x] Documentar comparación y límites; detenerse con `HUMAN_GAMEPLAY_APPROVAL=PENDING`.
