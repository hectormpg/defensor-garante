# Gate 8C — Mesa de trabajo profesional

Diseño previo a implementación. Modo: operar sobre un expediente. Se heredan el diorama aprobado, azul #0A263D, amarillo #FFD300 y oro #8C6E39. Papel claro para la fuente documental; carpeta azul para herramientas; amarillo reservado para selección y registro. Tipografía de documento serif y controles sans serif, sin dependencias nuevas.

| Momento | Propuesta de interacción |
|---|---|
| Caso | Expediente de misión con propósito, dificultad INTRODUCTORY/FOUNDATIONAL/TRIPLEX y alcance formativo. |
| Recepción | Solicitud abierta y cuatro herramientas de análisis; cambiar herramienta conserva borrador. Confirmar envío muestra un aviso de bloqueo, permite cancelar y registra mediante el contrato existente. |
| Turnado | Directorio con roles y bandeja de destinatarios seleccionados; aún sin implementar. |
| Búsqueda | Documentos en tablero comparativo por ciclo, con estados apoyados sólo por evidencia disponible. No etiquetar automáticamente faltantes como respuestas correctas. Aún sin implementar. |
| Salida | Preparación de actuación con decisiones anteriores como antecedentes, sin respuestas esperadas. Aún sin implementar. |
| Resultado | Dictamen con causa, consecuencia y aprendizaje; conservar el disclosure jurídico y la traza de Gate 8B. |

La vertical slice se limita a Recepción Golden. Las seis estaciones y la transición dirigida existente son el acceso al expediente. La confirmación es una interacción de presentación: el controller conserva registro, bloqueo, persistencia y feedback diferido. En revisión se conserva acceso a todas las herramientas deshabilitadas.

Ergonomía: documento y herramientas en dos columnas en escritorio; en móvil, apertura explícita de solicitud y documentos para conservar las herramientas visibles desde el inicio. Nunca se descarta contenido. Navegación por botones semánticos, foco visible y confirmación cancelable con Escape. Las selecciones se conservan al cambiar de herramienta. No se añaden pistas ni nuevos hechos.

Evidencia: `evidence/before-{1440,1366,390}.png` conserva el recorrido previo; `after-*` documenta el prototipo. Son recorridos automatizados, no validación humana. Pendiente revisión visual y de gameplay antes de extender el sistema.

| Resolución | Anterior | Prototipo | Confirmación | Regreso a oficina |
|---|---|---|---|---|
| 1440×900 | [Antes](evidence/before-1440.png) | [Después](evidence/after-1440.png) | [Registro](evidence/confirm-1440.png) | [Registrado](evidence/registered-1440.png) |
| 1366×768 | [Antes](evidence/before-1366.png) | [Después](evidence/after-1366.png) | [Registro](evidence/confirm-1366.png) | [Registrado](evidence/registered-1366.png) |
| 390×844 | [Antes](evidence/before-390.png) | [Después](evidence/after-390.png) | [Registro](evidence/confirm-390.png) | [Registrado](evidence/registered-390.png) |

[Documento móvil abierto](evidence/document-390.png). `capture.mjs` reproduce el recorrido con el runner administrado y puertos aislados. Los valores escogidos son acciones de la captura automatizada, no pistas del producto.

Límites: la transición 3D y el aviso de registro de la oficina siguen siendo los existentes; las otras tres etapas aún usan su interfaz anterior. En móvil leer el documento requiere abrirlo y desplazarse; el análisis usa una herramienta a la vez. La tipografía de controles usa Arial del sistema para cumplir la restricción de no instalar dependencias; el detector emite una advertencia estética por esa elección. Falta validación humana de descubrimiento de herramientas y comprensión del compromiso de registro. No se afirma fidelidad total ni experiencia completa rediseñada.

Validación: 346 unitarias PASS; typecheck PASS; build PASS (aviso de chunk grande preexistente); 19 E2E PASS, 54,6 s, exit 0, puerto 59954 liberado. Incluye teclado, conservación de borrador y ausencia de overflow en las tres resoluciones; confirmación cancelable, Golden completo, restauración y revisión bloqueada; Foundational, Triplex, Práctica y fallback. Una corrida concurrente con unitarias/build tuvo un timeout del recorrido largo 3D/2D (18/19); la repetición aislada pasó sin modificar timeouts. Capturas: exit 0, puerto 60073 liberado. Son 13 PNG, incluidos antes/después y confirmación/regreso en cada resolución.
