# Gate 8O — Salida documental: diseño refinado

**Estado:** propuesta; todavía no implementar.  
**Revisión de jugabilidad:** `HUMAN_GAMEPLAY_APPROVAL=PENDING`.  
**Alcance:** estación Salida experimental de NÓMINA 2/C2 en Práctica, únicamente después de validar esta propuesta. No habilita envíos externos.

## 1. Hechos del flujo actual

### Acceso físico a la estación

En Práctica, `canOpenMesa1Response` permite abrir Salida cuando `INBOX`, `AREA_DIRECTORY` y `ARCHIVE` están registrados. Cada estación se marca en la oficina desde las decisiones que conserva el controller. El acceso solo indica que existen las tres actuaciones previas; no acredita que una búsqueda pedida después se haya ejecutado ni que exista una respuesta sustantiva preparada.

### Cuatro estados distintos

| Estado | Evidencia actual | Qué permite afirmar |
|---|---|---|
| 1. Actuación de Búsqueda registrada | Decisión `mesa1-search-assessment` con `assessment`, `searchGapIds`, `requestedAction` | El jugador registró esa valoración y esos campos. |
| 2. Búsqueda adicional solicitada | `requestedAction === 'REQUEST_ADDITIONAL_SEARCH'` dentro de la decisión anterior | Se pidió ampliar la búsqueda. No prueba que la petición se ejecutara. |
| 3. Búsqueda efectivamente ampliada | No hay decisión de recuperación ni constancia posterior en la variante NOMINA 2/C2 | Actualmente no está representada ni puede inferirse. |
| 4. Expediente disponible para preparar una salida | Recepción, Turnado y Búsqueda están registrados | La estación puede abrirse para una decisión de continuidad. No equivale a “respuesta lista”. |

La variante NÓMINA contiene dos constancias ficticias iniciales: reporte de Liquidación de Pagos e índice del Archivo auxiliar. La segunda describe una referencia con ubicación pendiente, pero no aporta su contenido. No hay una constancia de ampliación, una respuesta institucional ni un documento de respuesta.

### Causa de la discrepancia de estado

`Mesa1Experience` deriva actualmente `caseState` de campos estáticos (`substantiveAnalysisRequired`, `systemsSpecified` y `systemsVerified`). NÓMINA 2/C2 no define esos campos, así que cae en `RESPONSE_READY`, incluso si la decisión guardada pidió otra búsqueda. `ResponseDecisionTask` filtra las opciones existentes con ese estado: `RESPONSE_READY` ofrece `RESPOND_DIRECTLY` y `CONTINUE_TO_MESA2`; `SEARCH_IN_PROGRESS` ofrece `REQUEST_ADDITIONAL_SEARCH` y `CONTINUE_TO_MESA2`.

El controller no convierte `requestedAction` en ejecución de búsqueda. Su secuencia de Evaluación agrega `mesa1-search-recovery` solamente para variantes que tengan `searchRecoveryActions` y una valoración `INSUFFICIENT`; NOMINA no tiene esas acciones. La decisión de salida existente persiste exactamente `{ outcome, targetLevel }`. No existe campo para redactar un texto, adjuntar documentos, notificar a la persona solicitante ni enviar una respuesta.

NÓMINA 2/C2 es de Práctica, no tiene `expectedDecisions` y no es elegible para Evaluación. Por ello, una corrección de proyección de estado limitada a esta variante y modo no requiere scoring ni un cambio de elegibilidad. Una alteración general del cálculo de estado sí podría cambiar las opciones disponibles de otras variantes o de Evaluación y queda fuera de esta propuesta.

## 2. Continuidad propuesta: impacto mínimo

1. Mantener la regla física de acceso a Salida con las tres actuaciones ya registradas. No fingir que una ampliación ocurrió para abrirla.
2. En la proyección de estado de NÓMINA Práctica, leer la decisión de Búsqueda ya guardada. Si no es `SUFFICIENT`, representar el expediente como búsqueda no concluida; en el caso pedido, mostrar literalmente que se registró `REQUEST_ADDITIONAL_SEARCH` y que no consta una actuación posterior de ampliación.
3. Usar únicamente el catálogo de salidas existente filtrado por el estado `SEARCH_IN_PROGRESS`: `REQUEST_ADDITIONAL_SEARCH` o `CONTINUE_TO_MESA2`. No mostrar `RESPOND_DIRECTLY` mientras el registro de Búsqueda indique que sigue sin resolverse. El jugador conserva la decisión; no se autoelige una opción.
4. Tratar Salida en ese caso como registro de una decisión para continuar el procedimiento, no como preparación o envío de una respuesta sustantiva. El expediente final debe decir qué outcome se registró, no que se envió una respuesta.
5. No crear constancias de ampliación. Una ampliación efectiva requiere una fuente de datos y una actuación explícitamente autorizadas en un Gate futuro.

Esta solución cambia solo una proyección de interfaz de Práctica para la variante experimental y reutiliza las opciones existentes. No añade campos ni convierte la solicitud de búsqueda en ejecución. Si se desea registrar ejecución y nuevos resultados, será necesario diseñar y aprobar una mecánica/documentos de recuperación; no se debe simular con el contrato presente.

### Límite que requiere revisión antes de implementar

NÓMINA también ofrece `UNCLEAR` / `CLARIFY_SEARCH_RECORD`. El catálogo actual de salida para `SEARCH_IN_PROGRESS` no contiene una opción de aclaración de constancia. Antes de implementar se deberá decidir cómo se representa ese subcaso sin declarar la búsqueda lista ni renombrar una opción existente. El alcance mínimo de esta propuesta acepta únicamente la rama `INSUFFICIENT` + `REQUEST_ADDITIONAL_SEARCH`; no inventa una solución para la rama de aclaración.

## 3. Estación Salida 2.5D

### Composición visual

Mantener el vocabulario visual de las cuatro referencias de `C:\Users\hm.perez\Pictures\Defensor`: madera cálida, folios y carpetas crema, azul marino, latón, sombras de capas, pinzas y herramientas con relieve, y un panel de misión legible. Las referencias son dirección artística; no se insertan como fondos. El arte maestro de la oficina 3D permanece inmutable.

- **Carpeta del expediente:** solicitud original y actuaciones registradas de Recepción, Turnado y Búsqueda, en orden y solo lectura.
- **Separadores de procedencia:** documentos disponibles con sus títulos/citas y origen. Si no hay constancia de ampliación, mostrar un espacio marcado “sin actuación posterior registrada”; no sugerir inexistencia de documentos fuera del material del ejercicio.
- **Hoja de situación:** distinguir con rótulos y tratamiento visual `Actuación de Búsqueda registrada`, `Búsqueda adicional solicitada`, `Ampliación no registrada` y `Estación disponible para decisión de continuidad`.
- **Bandeja de decisión:** exclusivamente las opciones del catálogo existentes para el estado actual.
- **Hoja de preparación:** borrador efímero que resume solo la opción elegida y el expediente consultado. No parecer una carta final ni afirmar destinatario, texto de respuesta, anexos, notificación o envío.
- **Revisión y sello:** dialog de resumen, volver a editar, confirmar y registrar el outcome existente. Después, una ficha/acta de salida inmutable con `outcome` y `targetLevel` mostrados fielmente.

### Recorrido jugable

1. Abrir la carpeta recibida y revisar las actuaciones históricas.
2. Contrastar la decisión de Búsqueda con las constancias que realmente están en el expediente.
3. Ver que se pidió ampliar la búsqueda y que el expediente no registra que la ampliación se haya realizado.
4. Elegir una de las opciones actualmente disponibles para el estado pendiente.
5. Revisar el outcome y nivel destino; volver a editar o registrar.
6. Ver el estado final desde la decisión guardada, sin sello de envío ni confirmación externa.

## 4. Contratos y archivos protegidos

No modificar `Mesa1Controller`, decisiones persistidas, `assessment` / `searchGapIds` / `requestedAction`, `outcome` / `targetLevel`, scoring, Case Bank, evaluación de elegibilidad, reglas jurídicas, Knowledge Bundles, Evaluación, Testado ni geometría/materiales del arte maestro de la oficina 3D.

La futura implementación solo puede derivar una vista de estado a partir de la decisión ya registrada y mostrar los valores de decisión existentes. Si la implementación requiere una nueva actuación de recuperación, nueva salida o cambio de opción, deberá detenerse y solicitar diseño/autorización específica antes de tocar contratos.

## 5. Archivos fuente inspeccionados

- `src/features/mesa1/ui/Mesa1Experience.tsx`: elegibilidad de estación, estado desde hechos y proyección de decisiones guardadas.
- `src/features/mesa1/ui/ResponseDecisionTask.tsx`: catálogo filtrado por estado y payload `{ outcome, targetLevel }`.
- `src/features/mesa1/application/Mesa1Controller.ts`: secuencia estructurada de Evaluación y requisitos de recuperación.
- `src/features/mesa1/content/caseVariants/nominaFullProcessPractice.ts`: hechos, dos constancias, opciones de Búsqueda y ausencia de recuperación.
- `src/features/mesa1/content/caseVariants/types.ts`: catálogos compartidos de opciones.

