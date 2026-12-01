# Gate 8L — Escritorio experimental de Turnado

Vertical slice aislada para el recorrido experimental: Recepción registrada → preparar turno → revisar documento → registrar → regresar a la oficina.

La ruta experimental deriva las citas y su procedencia de la ficha inmutable de Recepción. El jugador puede asignar y retirar áreas antes del registro. La instrucción descriptiva se compone de esas citas y áreas; no se persiste como decisión adicional. Las citas se reproducen literalmente, incluso si el jugador identificó mal un dato. Las fuentes que no existen permanecen pendientes y no habilitan una conclusión jurídica.

El registro usa el contrato vigente del controller (`selectedAreaIds`). El documento sintético se presenta como borrador antes de registrar y en solo lectura después. No es un oficio institucional, no recibe folio oficial ni transmite información. Al volver a la oficina se refleja el avance de Turnado y la disponibilidad de la actividad siguiente según el estado vigente.

El escritorio habitual de Turnado sigue siendo la ruta por defecto y la ruta de Evaluación. Esta experiencia no implementa Búsqueda ni Salida y no cambia el motor de dominio, scoring, Case Bank ni reglas jurídicas.

## Capturas

- [Expediente recibido](evidence/00-expediente-recibido.png)
- [Consulta del directorio](evidence/01-consulta-directorio.png)
- [Borrador con asignaciones editables](evidence/02-borrador-con-dos-asignaciones.png)
- [Revisión antes del registro](evidence/03-revision-antes-del-registro.png)
- [Documento registrado en solo lectura](evidence/04-documento-registrado.png)
- [Regreso a la oficina y avance](evidence/05-regreso-a-la-oficina.png)

## Verificación

- Unit tests: 371 aprobados en 68 archivos.
- Playwright E2E integral: 75 aprobados.
- TypeScript: `tsc --noEmit`, aprobado.
- Build: Vite aprobado; conserva el aviso de chunk grande existente.
- La prueba E2E de la slice cubre lectura de la Recepción registrada, consulta y edición del directorio, borrador derivado, revisión cancelable, registro, documento inmutable y retorno a la oficina.
- Pruebas de componente verifican procedencia literal, conservación de un periodo mal identificado, modo solo lectura y paridad del payload del controller.

Los resultados son validación técnica, no aprobación de jugabilidad humana. `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

## Integridad de evidencias

Se guardó un baseline de 107 artefactos protegidos y, después de la última regresión integral, los 107 coinciden byte por byte; no hay archivos faltantes. La oficina 3D y su arte no se modificaron. Ver `validation.json` y `evidence-manifest.json`.
