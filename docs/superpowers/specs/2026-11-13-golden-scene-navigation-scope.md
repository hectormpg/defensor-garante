# Gate — Evaluación Golden y navegación por escenas

## Auditoría previa y alcance exacto

### Referencias aprobadas observadas

Las cuatro imágenes de `C:\Users\hm.perez\Pictures\Defensor` establecen cuatro composiciones: (1) entrada de la Unidad con modo, progreso y misión; (2) escritorio de Recepción con solicitud física y hoja de actuación; (3) oficina 3D inmutable con estaciones identificadas y destino siguiente destacado; (4) escritorio de trabajo con documento, actuación, revisión y controles de registro. La implementación debe reutilizar materiales y jerarquía, no colocar estas referencias como fondos.

### Componentes y rutas actuales

| Momento | Implementación existente | Brecha observada | Alcance de esta intervención |
|---|---|---|---|
| Entrada a Mesa 1 | `src/app/App.tsx` (`dg-home`); `Mesa1Experience.tsx` (`WELCOME`) | Entrada y selector de modo son paneles convencionales; no sitúan misión ni expediente como objetos | Adaptar entrada y selección al lenguaje de escena sin alterar selección, elegibilidad ni acciones |
| Oficina | `OfficeScene`, `OfficeEnvironment`, `OfficeDesk`, `OfficeNavigationHud`, `FallbackOffice` | Hay oficina 3D real y navegación; la instrucción de progreso queda separada del foco de misión | Reusar todo el arte y HUD; envolverlos con una misión contextual y resaltar solo destinos disponibles |
| Recepción | `ReceptionDocumentDesk`, `ReceptionEvidenceWorkbench`, `GoldenReceptionDesk`, `TaskWorkspace` | El escritorio documental es exclusivo de variantes de Práctica; Golden Evaluation llega a `TaskWorkspace` | Primera vertical slice: escena de documento y herramientas para Golden, reutilizando el formulario/controladores y el diálogo de revisión actuales |
| Turnado | `RoutingDocumentDesk`, `ExperimentalTurnadoDesk`, `TaskWorkspace` | Mesa documental general existe, pero la ruta puede caer al formulario | Reusar escritorio general en ambas modalidades; conservar directorio, borrador y `selectedAreaIds` |
| Búsqueda | `SearchDocumentDesk`, `ExperimentalNominaSearchDesk`, `TaskWorkspace` | Mesa general y experimental existen; Evaluación cae a vista convencional | Reusar mesa general para Golden; conservar `assessment`, `searchGapIds`, `requestedAction`, recuperación y revisión actual |
| Salida | `ResponseDecisionTask`, `ExperimentalNominaOutputDesk`, `TaskWorkspace` | Experimental NÓMINA tiene mesa; Golden usa espacio convencional | Reusar una mesa documental compartida para Golden sin simular envío, firma o notificación |
| Resultado | `ResultReview`, `PracticeFeedback` | La pantalla final es revisión de datos, no cierre espacial de misión | Presentar cierre de misión y consulta de decisiones persistidas, manteniendo íntegros contenido y scoring diferido |

### Sistema común a implementar

1. Un marco `SceneShell` compartido por bienvenida, oficina, tarea, revisión y resultado: título de misión, etapa, acción contextual, contenido de escena y navegación accesible.
2. Un único estado de escena en `Mesa1Experience`; las sub-vistas de una estación (expediente, herramienta, revisión) cambian dentro de esa escena y conservan borradores. El cambio no alterará `Mesa1Controller` ni la persistencia.
3. Barra/guía de progreso derivada exclusivamente del estado que ya expone controller/evaluation progress. Foco visual y semántica accesible para la acción disponible; nada revelará si una respuesta de Evaluación es correcta.
4. Escritorios/documentos existentes como superficies 2.5D. Reutilizar sus hojas, bandejas, citas, carpetas y diálogos; completar estados solo cuando haya contenido visual ya disponible. No introducir datos o reglas de negocio.
5. Transiciones breves CSS respetando `prefers-reduced-motion`. Escritorio con área de trabajo acotada; documentos con desplazamiento interno; en móvil, navegación contextual entre expediente/herramientas/actuación.
6. Modo explícito en copy/estados: Práctica mantiene sus ayudas existentes; Evaluación oculta ayudas y retroalimentación hasta el cierre. Los controles de Evaluación mantienen bloqueo postregistro.

### Reutilización y no reconstrucción

Se reutilizan `OfficeScene` y su fallback, `OfficeNavigationHud`, `ReceptionDocumentDesk`, `RoutingDocumentDesk`, `SearchDocumentDesk`, `ExperimentalNominaOutputDesk` como patrón, `DecisionReviewDialog`, `DocumentViewport`, `DocumentAnnotations`, `ResultReview`, y todas las funciones actuales de envío/registro. `TaskWorkspace` continúa como fallback seguro para variantes no cubiertas y mantiene su semántica. No se reimplementan decisiones, validación de formularios, puntuación, persistencia, elegibilidad ni catálogo de casos.

### Archivos previstos

- Nuevos: `src/features/mesa1/ui/SceneShell.tsx`, `src/features/mesa1/ui/sceneShell.css`, tests de componente, y este documento de alcance.
- Ajustes limitados a UX: `src/app/App.tsx`; `src/features/mesa1/ui/Mesa1Experience.tsx`; componentes de tarea/desk requeridos para enrutar Evaluación a sus escritorios existentes; `src/features/mesa1/styles/mesa1.css`.
- Pruebas: E2E Golden y Práctica existentes más cobertura de navegación/escenas. Evidencia nueva en directorio exclusivo Gate con manifiesto SHA-256.
- Protegidos explícitamente: `src/features/mesa1/application/Mesa1Controller.ts`, contratos/dominio, scoring/engine, Case Bank/case variants, `src/features/testado/**`, arte maestro y geometría/materiales de la oficina 3D. Sin migraciones de persistencia.

### Validación y límite de aprobación

Typecheck, unitarias, build, E2E Golden completa y regresiones de Práctica. Capturas nuevas de entrada, oficina, cuatro etapas, resultado y escenas móvil; comparación documentada contra las cuatro referencias. Las pruebas comprueban continuidad técnica, nunca aprobación de jugabilidad. Estado final: `HUMAN_GAMEPLAY_APPROVAL=PENDING`.
