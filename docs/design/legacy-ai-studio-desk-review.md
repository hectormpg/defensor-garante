# Revisión del escritorio original de AI Studio

> **Actualización de Gate 8E (2026-11-05):** el repositorio original fue recuperado en `C:\Desarrollo\Defensor_gmni_reference` y verificado en `a46623138de15472696a136cbb27c464b780a501`. El estado de acceso “bloqueado” y la matriz “provisional” que siguen abajo describen la revisión inicial y quedaron supersedidos. La matriz respaldada por inspección está en [Gate 8E: reutilización AI Studio](gate-8e/legacy-reuse-matrix.md). El posible doble toggle continúa como riesgo inferido: no hay una prueba específica que lo declare reproducido. No se modificó el repositorio original.

**Estado:** revisión documental parcial; requiere acceso verificable al código original antes de decidir reutilización.
**Proyecto actual:** Defensor Garante, worktree `feat/mesa-1`.
**HEAD revisado:** `f495875db129a21d724d2fc80c76f94e42240dfa`.
**Referencia solicitada:** [`hectormpg/Defensor_gmni`](https://github.com/hectormpg/Defensor_gmni). `git ls-remote` reportó HEAD `a46623138de15472696a136cbb27c464b780a501`; no fue posible obtener su árbol o los blobs: el clon HTTPS falló con `SEC_E_NO_CREDENTIALS`, y las consultas web a GitHub/raw no entregaron el contenido. Por tanto, no se atribuyen al original implementaciones, dependencias ni comportamiento que no hayan podido inspeccionarse.

## Resumen ejecutivo

La Mesa 1 actual ya tiene una experiencia de escritorio documental en Recepción Golden: `GoldenReceptionDesk` organiza Documento, Herramientas, Notas y Revisión; `DocumentAnnotations` permite seleccionar texto, guardar citas/notas manuales, relacionarlas opcionalmente con valoraciones y recuperar la ubicación. El estado de anotaciones sólo vive mientras la recepción está abierta y no afecta la decisión ni el scoring. La decisión se registra a través de `RequestTriageTask` y el controller existente.

La lista de componentes del escritorio original sugiere áreas potenciales de comparación, pero los nombres no prueban sus contratos. No se recomienda copiar componentes ni lógica hasta obtener el código original, revisar licencias y dependencias, y ejecutar la prueba aislada del doble evento. Las conclusiones de reutilización siguientes son provisionales y limitadas a la arquitectura actual y a la intención descrita por los nombres.

## Alcance y evidencia

### Verificado en Defensor Garante

- `src/features/mesa1/ui/GoldenReceptionDesk.tsx`: navegación de espacios, herramientas, resumen de decisiones, diálogo de confirmación con `showModal()`, edición antes de registrar y bloqueo visual tras el registro.
- `src/features/mesa1/ui/DocumentAnnotations.tsx`: selección manual (`selectionchange`), captura de cita y ubicación, nota editable, relación opcional con una de cuatro valoraciones, localización y eliminación. Usa CSS Custom Highlight cuando está disponible; la bandeja textual permanece como alternativa. No evalúa respuestas ni persiste la anotación.
- `src/features/mesa1/ui/RequestTriageTask.tsx`: mantiene el modelo de borrador, crea la decisión mediante `createMesa1Decision` y la entrega mediante `onSubmitDecision`; el control semántico sigue en el controller.
- `src/features/mesa1/ui/TaskWorkspace.tsx`: monta el escritorio sólo en el punto INBOX y en el caso Golden identificado; las demás estaciones conservan su interfaz actual.
- `src/features/mesa1/ui/goldenReception.css`: paleta derivada de azul `#0a263d`, amarillo `#ffd300`, oro/madera `#8c6e39`, papel claro y tipografía serif para documento con sans-serif para controles.
- El producto actual usa React, TypeScript, Vite y Vitest; no se encontró el código original en branches, tags, ni en los archivos del worktree.

### No verificado

Para el escritorio original no se pudieron comprobar implementación, props/contratos, estilos, accesibilidad, licencias, dependencias, pruebas, ni si los handlers `onMouseUp` y `onClick` disparan una misma acción. Tampoco se pudo determinar si estos ocho nombres son componentes React, nombres de archivo, o referencias a componentes de una versión del proyecto distinta a la rama accesible.

## Inventario y matriz de reutilización

“Adaptar/rediseñar/descartar” expresa una recomendación preliminar para una futura revisión; no significa que el código original se haya inspeccionado o que exista algo aprobado para copiar.

| Componente original solicitado | Área que sugiere el nombre | Correspondencia actual comprobada | Recomendación provisional | Condición antes de reutilizar |
|---|---|---|---|---|
| `DocumentViewer` | Lectura/presentación de documento | `RequestTriageDocument` presenta solicitud, hechos y documentos; `DocumentAnnotations` localiza citas | **Adaptar** el patrón de lectura si aporta una mejora demostrable; conservar el renderer/documento actual como fuente de contenido | Inspeccionar manejo de texto íntegro, selección, foco, responsive y dependencias; nunca importar contenido histórico automáticamente |
| `DocumentFieldInteractive` | Campos o zonas interactivas en documento | Selección textual manual y bandeja de anotaciones; no hay campos jurídicos editables dentro del documento | **Rediseñar** para Plumón como capa manual de marcado, no como formulario que infiere valores | Separar overlay de anotación del modelo de decisión y verificar teclado/lector de pantalla |
| `DeskToolbar` | Herramientas del escritorio | `GoldenReceptionDesk` ya navega por cuatro espacios y cuatro herramientas | **Adaptar** sólo patrones de interacción o jerarquía visual útiles | No duplicar navegación, estado ni comandos de registro |
| `DossierTurnTransitionModal` | Transición de expediente/turnado | Hay transición por controller entre estaciones; no se identificó un modal equivalente en la slice | **Rediseñar** únicamente si la transición actual revela una necesidad de orientación comprobada | No migrar reglas de turnado, unidades, mensajes jurídicos o contenido de expedientes |
| `ClueModal` | Presentación de indicio/pista | La práctica puede solicitar orientación; Evaluación difiere feedback al cierre | **Rediseñar** como patrón de presentación neutral sólo tras conocer su contrato | No portar pistas/respuestas, criterios de scoring ni lógica de evaluación del original |
| `CommitteeChallenge` | Reto o actividad de comité | No hay correspondencia que autorice migrar una mecánica/contenido equivalente | **Descartar** como componente funcional hasta revisión de propósito y dominio | No migrar reglas, scoring, roles ni casos históricos |
| `EvaluationSummary` | Resumen/resultado de evaluación | Mesa 1 conserva resultados y review-only; el detalle pedagógico e inmutable pertenece al flujo actual | **Adaptar** únicamente estructura visual secundaria si coincide con el contrato actual | Preservar resultado, trazabilidad, causalidad, bloqueo y separación de feedback |
| `Certificate` | Certificado o cierre | No se identificó contrato de certificado en el objetivo/flujo actual | **Descartar** hasta que exista requisito de producto explícito | No crear credenciales, logros ni afirmaciones de competencia por analogía |

## Mecánica conceptual: Plumón de Testado

### Propósito

Dar al usuario una herramienta manual para marcar en una imagen/documento los fragmentos que desea testar y corregir su propio sobretestado. La mecánica representa trabajo de revisión visual; no determina automáticamente qué debe testarse ni si la actuación es jurídicamente correcta.

### Ciclo propuesto

1. **Abrir documento:** mostrar la imagen original completa como fuente inmutable, con etiquetas semánticas legibles y acceso al texto alternativo/transcripción cuando exista.
2. **Elegir herramienta:** plumón para trazar/seleccionar una zona y borrador para quitar o ajustar la propia marca. La interfaz distingue las marcas del participante del contenido original mediante borde/patrón y etiqueta, además del color.
3. **Marcar manualmente:** permitir trazos sobre la imagen mediante puntero/táctil; ofrecer una operación de selección equivalente por teclado (por ejemplo, elegir una región o etiqueta y activar “Marcar”) para no hacer del dibujo una barrera de acceso. No iniciar marcas automáticas.
4. **Etiquetar semánticamente:** asociar la marca, si el participante decide hacerlo, a una categoría neutral y explícita disponible para el ejercicio; conservar texto/identificador accesible y evitar asumir el fundamento jurídico.
5. **Corregir sobretestado:** permitir reducir, dividir o borrar una marca antes de confirmar. La corrección debe actualizar únicamente las anotaciones personales y dejar claro qué trazo se modificó.
6. **Revisar y confirmar:** mostrar imagen + regiones marcadas + etiquetas elegidas para revisión explícita. Hasta confirmar, todo es borrador reversible. El significado de confirmar (entrega, persistencia o sólo cierre de actividad) deberá definirse por el contrato del futuro gate; esta propuesta no autoriza persistencia.
7. **Cerrar:** mantener diferenciados documento original, marcas personales y cualquier decisión persistida. En Evaluation, no revelar criterios ni valoración hasta el punto permitido por el flujo autorizado.

### Invariantes

- La imagen fuente no se edita ni se sobrescribe; el plumón genera una capa de anotaciones separada.
- La persona selecciona las zonas y aplica las etiquetas; no se sugieren regiones correctas, no hay autocompletado jurídico.
- Cada trazo/selección puede editarse o eliminarse antes de confirmar, incluidos los casos de sobretestado.
- Las etiquetas deben tener nombre visible, descripción accesible y asociación inequívoca con la región.
- Las anotaciones no se convierten por sí mismas en decisión, puntuación, respuesta esperada ni evidencia jurídica validada.
- Definir explícitamente ciclo de vida, retención, serialización, reanudación y eliminación antes de implementar; no prometer que las marcas sobreviven al cierre si no existe persistencia aprobada.

## Riesgos identificados

1. **Riesgo de procedencia:** no se inspeccionaron los archivos fuente originales; la matriz no es una evaluación de calidad de esas implementaciones.
2. **Doble evento:** si una acción se ejecuta desde `onMouseUp` y `onClick`, un mismo gesto puede disparar dos veces, en especial en secuencias puntero/ratón o en pruebas de navegador. No se afirma que ocurra; queda sin verificar.
3. **Mezcla de dominio:** componentes visuales podrían acoplar hechos, respuestas esperadas, jurisdicción, scoring o estados históricos a la interfaz. Esos contratos no deben migrarse por similitud visual.
4. **Pérdida de integridad documental:** transformar la imagen o texto original en un canvas editable podría destruir fuente, selección, accesibilidad o trazabilidad. Mantener original y anotaciones como capas separadas.
5. **Accesibilidad de dibujo:** una herramienta exclusivamente pointer/touch excluye navegación por teclado y usuarios de lector de pantalla.
6. **Persistencia y privacidad:** citas, regiones, notas o coordenadas pueden contener o revelar información del expediente. Retención y exportación requieren decisión explícita.
7. **Dependencias/licencias:** desconocidas. No portar paquetes, fuentes, imágenes, iconos, assets, código ni licencias hasta inventariarlos y verificar compatibilidad.
8. **Desajuste de mecánicas:** Mesa 1 trabaja con decisiones estructuradas y anotaciones de texto; Testado trabaja sobre regiones visuales. Compartir gramática visual no implica compartir reducer, estado, evaluación ni componente interactivo.

## Verificación aislada de `onMouseUp` / `onClick`

**Resultado: BLOQUEADA por falta del código original; no se ejecutó un test contra esos componentes.** No se simula un resultado con un componente reconstruido a partir del nombre.

Al recibir los archivos exactos, aislar `DocumentFieldInteractive` (y cualquier handler invocado por `DocumentViewer`) con el test runner que ya use el repo original. El test debe montar el componente original sin migrarlo al producto y observar una función espía que represente la acción observable:

1. Un clic primario sobre un campo dispara como máximo una acción semántica.
2. Un gesto de selección/arrastre que termina en `mouseup` no registra una segunda acción por el `click` sintetizado.
3. Doble clic, puntero táctil y activación de teclado se prueban por separado y según la interacción pretendida.
4. La secuencia real de eventos del navegador se contrasta en Chromium con un fixture mínimo; no basta con llamar ambos handlers directamente.
5. Se documenta el conteo de llamadas, el target y el orden de eventos. Si se confirma duplicación, corregir primero en el origen con guardas/idempotencia o un único evento semántico y volver a ejecutar el test allí.

Hasta tener fuente y salida reproducible, el riesgo permanece abierto y la fila de `DocumentFieldInteractive` no debe considerarse reutilizable.

## Elementos jurídicos y técnicos que no deben migrarse

### Jurídicos y de contenido

- Reglas, fundamentos normativos, criterios de divulgación/testado, interpretaciones, referencias jurídicas y conclusiones.
- Expedientes históricos, documentos, imágenes, datos personales, nombres de autoridades, unidades, personas, montos y metadatos.
- Respuestas esperadas, distractores, claves de evaluación, severidades, umbrales, rúbricas y retroalimentación.
- Estados de competencia, turnado, publicación, clasificación o protección de información.

Sólo contenido aprobado para Defensor Garante puede aparecer en el producto, respaldado por su proceso de revisión propio; similitud con un repositorio previo no acredita vigencia ni aplicabilidad.

### Técnicos

- Estado global, reducers/stores, persistencia local/remota, identificadores, formato de serialización, historial y analítica.
- APIs de eventos, handlers de mouse/touch, coordenadas relativas a imagen, crop/zoom y dependencias de canvas.
- Paquetes, versiones, fuentes, íconos, assets, servicios, secretos/configuración y licencias.
- Control de acceso, rutas, telemetría, llamadas de red y mecanismos de exportación.

La alternativa segura es documentar comportamiento deseado y reimplementar en la arquitectura actual sólo tras una decisión de alcance, sin copiar contratos ocultos.

## Lenguaje visual compartido, mecánicas distintas

Propuesta, no implementación: usar papel marfil para fuente, marco azul institucional `#0A263D` para contexto/estructura, oro `#8C6E39` para separadores y acentos, y amarillo `#FFD300` para foco/selección activa con un segundo indicador no cromático (borde, patrón o texto). Usar tipografía de lectura editorial en el documento y sans-serif legible en controles. Estados con verbos explícitos (“seleccionado”, “borrador”, “registrado”), focos visibles y movimiento breve que confirme una acción sin ocultar contenido.

En Mesa 1, las herramientas siguen siendo valoración estructurada del expediente y sus decisiones del controller. En Testado, el plumón manipula sólo una capa visual manual sobre imagen/documento. Compartir tokens de color, papel, tipografía, botones y focos; no compartir la semántica de las herramientas ni sugerir que una marca equivale a una decisión jurídica.

La imagen maestra `DG-OFFICE-ART-LOCK-001` queda fuera de alcance: no se edita, transforma, recorta ni reemplaza.

## Integración por fases

1. **Desbloquear revisión del legado:** obtener checkout autorizado y reproducible, identificar commit, licencias, archivos/assets y pruebas; confirmar correspondencia entre nombres y componentes.
2. **Auditar contratos y eventos:** trazar datos, efectos, dependencias, fuentes de contenido y persistencia; ejecutar el test aislado de doble evento; clasificar componentes con evidencia.
3. **Especificar Testado:** definir tipos de región, etiquetas permitidas con aprobación de dominio, interacción manual, teclado, accesibilidad, ciclo de vida y reglas de no filtración. Acordar antes si las marcas son sólo de sesión o persistentes.
4. **Prototipo aislado:** construir una prueba visual sin conexión con scoring, decisiones, datos históricos ni persistencia real; probar imagen intacta + overlay, corrección de sobretestado y teclado/táctil.
5. **Validar con revisión humana y técnica:** revisar contenido jurídico por responsables, accesibilidad, privacidad, responsive y pruebas de navegador. Gate 8D sigue independiente y sin cambios hasta autorización expresa.
6. **Integración autorizada:** sólo después de aprobar el prototipo, decidir el punto de entrada dentro del producto y conectar únicamente las decisiones explícitas; no alterar Mesa 1 ni su arte maestro por arrastre.

## Recomendaciones de pruebas para la fase futura

- **Origen aislado:** test de eventos `mouseup`/`click` y secuencias mouse, touch y teclado; verificar una sola acción semántica por activación.
- **Integridad:** hash de imagen fuente antes/después; las regiones anotadas no cambian bytes del original; retirar/editar una marca deja intacto el resto.
- **Interacción:** crear marca manual, corregir sobretestado, reetiquetar, deshacer/eliminar y confirmar/cancelar; verificar orden y foco.
- **No filtración:** ninguna marca/etiqueta preseleccionada; ningún criterio esperado o feedback anticipado fuera del flujo autorizado.
- **Accesibilidad:** teclado sin arrastre obligatorio, nombre/rol/estado accesibles, foco visible, contraste no dependiente sólo del color, zoom y lector de pantalla.
- **Navegadores/dispositivos:** Chromium y motor/navegadores objetivo, escritorio y viewport móvil; pointer, touch, selección y escalado de imagen.
- **Ciclo de vida:** cierre, refresh, reanudación y eliminación conforme a la política aprobada; comprobar que no haya persistencia accidental.
- **Regresión:** controller/scoring/dominio de Mesa 1, seis hotspots, fallback 2D, review-only y arte maestro permanecen sin cambios.

## Estado para revisión

| Entregable | Estado | Motivo |
|---|---|---|
| Inventario por nombre y comparación arquitectónica | Parcial | Arquitectura actual inspeccionada; fuente original no disponible |
| Matriz de reutilización | Provisional | Recomendaciones condicionadas, no evaluación de código original |
| Concepto de Plumón de Testado | Listo para revisión conceptual | Describe límites, ciclo y riesgos; no es especificación aprobada para implementación |
| Prueba original `onMouseUp`/`onClick` | No ejecutada | Faltan el componente original y su entorno de pruebas |
| Gate 8D e instrumentos congelados | Sin cambios en esta tarea | No se modificaron los documentos de `docs/usability/gate-8d/` |
| Producto y arte | Sin cambios en esta tarea | Sólo se añade este documento |

**Siguiente requisito:** facilitar un checkout/archivo accesible del commit original `a46623138de15472696a136cbb27c464b780a501` o corregir la referencia/credenciales. Después se completa el inventario, se valida la prueba aislada y se actualiza la matriz. No iniciar integración ni sesión humana desde este documento.
