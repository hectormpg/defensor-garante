# Evidencia histórica — nota de recuperación

Una ejecución E2E inicial del Gate 8M sobrescribió tres archivos del paquete de evidencia Gate 8L Turnado antes de redirigir las capturas del test al directorio Gate 8M. El manifiesto `evidence-manifest.json` contiene las huellas originales para identificar la pérdida.

Se restauraron y verificaron contra el manifiesto las capturas `00-expediente-recibido.png`, `01-consulta-directorio.png` y `02-borrador-con-dos-asignaciones.png`. La captura `04-documento-registrado.png` y `08-revision-movil-editada.png` también conservan su hash original.

No se encontraron copias locales idénticas para:

- `03-revision-antes-del-registro.png`
- `05-regreso-oficina-3d.png`
- `06-revision-movil.png`
- `07-revision-movil-referencias.png`

Los archivos actuales de esos nombres no coinciden con sus hashes originales del manifiesto. La pérdida queda registrada expresamente; las nuevas capturas de Gate 8M están en su propio directorio y el E2E actualizado ya no escribe en este paquete histórico.
