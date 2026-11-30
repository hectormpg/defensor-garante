# Gate 8N — Investigación documental jugable

## Intención

Convertir Búsqueda en una investigación de escritorio 2.5D accesible desde la oficina virtual, continuando el expediente y las áreas registradas en Turnado. La primera slice se limita al caso sintético `SERVICIOS_CONTRATO_GOLDEN_V1` en Práctica, que ya incluye dos constancias de búsqueda. El caso inicial `NOMINA_DIRECT_ROUTING_V1` no contiene respuestas de área y seguirá con Búsqueda pendiente; no se fabricarán documentos para completar ese recorrido.

## Datos y contratos comprobados

- `Mesa1Controller` registra Búsqueda con `assessment`, `searchGapIds` y `requestedAction`; la recuperación, si el bundle la ofrece, registra únicamente `actionId`.
- La variante Golden incorpora dos textos sintéticos de búsqueda asociados a las áreas y `EvidenceReader` ya permite abrirlos y compararlos con la solicitud.
- El lector conserva consulta/comparación solo como estado de interfaz. El contrato no persiste vínculos entre documentos e información solicitada.
- La UI experimental mostrará literalmente esos textos y su procedencia como constancias sintéticas, nunca como respuestas o fuentes verificadas del mundo real. Los apuntes de relación creados en la mesa serán temporales y se identificarán como tales; no se presentarán como parte de la actuación registrada.
- No se modifican controller, scoring, Case Bank, decisiones, reglas, Evaluación, Testado ni arte maestro.

## Enfoques considerados

1. **Usar Golden en Práctica (elegido).** Reutiliza sus dos constancias y los campos de decisión vigentes; permite mostrar una investigación real del contenido sintético sin cambiar datos ni elegibilidad. La misión Nomina permanece pendiente.
2. **Usar Triplex.** Tiene más documentos y una recuperación condicional, pero esa variante no está habilitada para Práctica. Activarla o mover su flujo cambiaría el límite de Evaluación/Case Bank y no procede.
3. **Extender Nomina con resultados sintéticos.** Haría continua la misión de Gate 8M, pero exige nuevos hechos/documentos y una decisión de modelo editorial; queda fuera hasta nueva autorización.

## Experiencia propuesta

- Escritorio 2.5D con expediente recibido, solicitud, dos constancias existentes como documentos físicos, índice consultable, comparación, tablero de apuntes, bitácora visual y bandeja de decisión.
- El jugador abre constancias y compara su contenido literal con la solicitud. Puede adjuntar una constancia a un componente solicitado como apunte local. Solo se marcará «localizado» aquello que el propio texto de una constancia afirme expresamente. Los componentes sin apoyo explícito quedarán «pendientes de verificar»; no se inferirá «inexistente».
- La decisión global, brechas y siguiente actuación continúan siendo las opciones que ya expone el controller. El repaso separará apuntes temporales, selección del jugador y cualquier elemento pendiente. Registrar no persistirá silenciosamente los apuntes.
- La recuperación condicional solo se presenta si el bundle habilita su contrato y existe evidencia asociada; la variante Golden actual no recibe acciones de recuperación añadidas.
- Ratón, teclado y tacto; navegación móvil con focos alternos para expediente, documento y herramientas.

## Correcciones acotadas de Gate 8M

- Afinar el encabezado/contador móvil de Recepción para evitar recortes, superposición y desperdicio vertical.
- Agregar enfoque móvil entre documento y ficha en Recepción, complementando la navegación de Turnado.
- Mantener accesos de foco de Turnado visibles al desplazarse en móvil y ajustar jerarquía/espaciado de carpetas y bandeja.
- Cambiar la observación de periodo en Turnado a una comparación visual de dos citas: periodo literal solicitado y periodo literal asentado. La cita histórica no se modifica y la nota se etiqueta como integridad textual, no valoración jurídica.

## Continuidad y evidencia

La entrada experimental se activa solo en Práctica para la variante Golden, después de Turnado por la ruta de oficina existente. Rutas estándar de otras variantes y toda Evaluación permanecen sin cambios. E2E y capturas Gate 8N escribirán a rutas nuevas bajo `docs/audits/gate-8n-search-25d/`; los E2E generales continuarán usando `testInfo.outputPath`. Antes/después se compararán los hashes de evidencias Gate 8M, auditorías históricas y archivos protegidos.

## Fuera de alcance

No se crean documentos de evidencia para Búsqueda, no se cambia la elegibilidad de casos, no se persiste un mapa de citas, no se introducen conclusiones jurídicas, y no se inicia Salida. Las capturas de verificación de la corrección Gate8M se guardan en la carpeta de evidencia nueva de Gate8N.

## Aprobación

Este diseño requiere revisión antes de implementar. `HUMAN_GAMEPLAY_APPROVAL=PENDING` incluso si las pruebas automatizadas pasan.

## Enmienda tras aprobación — precondición de Práctica

La verificación del código contradice la hipótesis de la opción A: `createMesa1GoldenVariant` fija explícitamente `caseDefinition.practiceEligibility: false`. `createMesa1FoundationalScholarshipVariant` y `createMesa1TriplexWorksVariant` también la fijan en `false`. Por tanto, ninguno de los casos con constancias de búsqueda puede entrar a un intento Práctica mediante `createMesa1Attempt` y el controller existente. Las variantes que sí son elegibles para Práctica no incluyen constancias de respuesta de área.

Conforme a la condición 1 aprobada, se detiene la integración de Búsqueda. No se cambia la elegibilidad, el Case Bank, el controller ni se crea un intento alterno que omita esa precondición. En esta entrega solo se implementarán las correcciones acotadas de Gate 8M indicadas arriba. La experiencia Búsqueda descrita en este documento queda propuesta, no implementada, hasta que se autorice una variante específica elegible para Práctica con evidencia sintética revisada.
