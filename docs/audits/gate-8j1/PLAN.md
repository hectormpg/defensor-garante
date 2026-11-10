# Gate 8J.1 — escritorio de investigación documental

Base: a412b1d8c7d3e9b5b20661db4579d309465af57e.

1. Congelar hashes de los archivos protegidos, incluyendo las capturas preexistentes. Examinar contratos y contenido de Golden, Foundational, Triplex y Práctica. Priorizar Triplex por sus cinco evidencias iniciales y recuperación condicional.
2. Añadir pruebas de paridad completa de payloads y visibilidad temporal antes de implementar. Conservar los constructores y validadores existentes de SearchAssessmentTask, reutilizando sus formularios como herramientas compactas del escritorio.
3. Crear un lector de evidencias reutilizable sobre DocumentViewport/useDocumentViewport y un escritorio de Búsqueda compuesto con DecisionReviewDialog. Abrir y comparar textos reales del expediente, sin convertir descripciones sintéticas en documentos completos inventados. Los pendientes serán pendientes de consulta, nunca diagnósticos jurídicos.
4. Integrar antecedentes propios, borrador, revisión cancelable, registro y consulta. Preservar el retorno a oficina de Evaluación, recuperación como segunda actuación inmutable y su revelación por acción coincidente. En Práctica, conservar la opción existente de preparar otra valoración como un nuevo registro, sin editar el anterior.
5. Adaptar las pruebas existentes a la confirmación explícita, añadir recorridos documentales en escritorio/móvil, recuperación correcta y alternativa, recarga y solo lectura. Revisar visualmente en una ronda conjunta y una confirmación si hace falta. Solicitar revisión independiente.
6. Ejecutar unitarias, E2E completas, typecheck, build, diff check e integridad. Registrar evidencia, informe y commits. Detenerse para revisión humana, sin iniciar Salida.

Límite contractual: la recuperación no permite volver a registrar la valoración inicial en Evaluación. Se consulta/compara la nueva evidencia junto a esa valoración inmutable; no se crea una decisión adicional. Los únicos archivos existentes de producto editables son SearchAssessmentTask.tsx y su integración en Mesa1Experience.tsx. Recepción, Turnado, Testado, oficina/HUD, controller, Case Bank, Knowledge Bundles y scoring quedan protegidos.
