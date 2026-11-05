# Gate 8E — Arquitectura del escritorio profesional unificado

**Tipo:** propuesta UX y arquitectura; no es implementación.
**Producto base:** `f495875db129a21d724d2fc80c76f94e42240dfa` (`feat/mesa-1`).
**Fuente AI Studio consultada:** `hectormpg/Defensor_gmni`, commit `a46623138de15472696a136cbb27c464b780a501`.
**Alcance:** documentación en `docs/design/gate-8e/`; producto, Gate 8D y referencia artística sin cambios.

## Decisión de diseño

Proponemos un escritorio común compuesto por una carpeta de expediente, un área de documentos, herramientas específicas de cada estación, un panel de borrador y una revisión explícita antes del registro. Compartirá estructura, jerarquía y lenguaje visual con la oficina 3D; cada actividad conservará su propia interacción profesional. El controller sigue siendo la única fuente de estado y reglas.

No se propone un formulario con cuatro títulos intercambiables. Recepción descompone la solicitud; Turnado distribuye responsabilidades; Búsqueda contrasta respuestas y evidencia; Salida elige una actuación consistente con el estado del expediente. El módulo Plumón de Testado queda fuera de estas estaciones.

## Paquete

- [Matriz de cobertura actual](ux-coverage-matrix.md): modos, casos, etapas y estados; distingue Gate 8C.2 de los formularios que siguen activos.
- [Arquitectura del escritorio](desktop-architecture.md): límites de componentes, estado y modos.
- [Wireframes conceptuales](wireframes.md): seis actividades en escritorio y móvil, con selección, revisión, registro y transición.
- [Matriz de reutilización AI Studio](legacy-reuse-matrix.md): patrones recuperables, destino y límites de migración.
- [Migración, riesgos y pruebas](migration-and-validation.md): etapas futuras y vertical slice propuesta.

## Evidencia y límites

Los estados y superficies actuales se derivan del código de Mesa 1 a HEAD indicado y de Gate 8C.2. El origen AI Studio se leyó desde el commit fijado. Un análisis separado llamado “Work” no fue localizable en el material de `docs/`; por ello, este diseño no le atribuye hallazgos. El posible doble toggle de `onMouseUp`/`onClick` se conserva como riesgo estático pendiente: no existe aquí una prueba específica que permita declararlo reproducido.

Los wireframes expresan intención, no comportamiento ya disponible. La aprobación de este paquete sólo habilitaría planear una implementación posterior; no aprueba por sí sola cambios de dominio, contenido, scoring, arte ni Gate 8D.

## Invariantes

1. La oficina 3D, el avatar, la cámara dirigida, los seis hotspots y el fallback 2D permanecen puntos de entrada y contexto.
2. El contenido documental llega de los contratos/casos actuales; los componentes de presentación no lo completan ni lo reinterpretan.
3. Borrador, confirmación y registro son estados distintos. Sólo el controller acepta la decisión registrada.
4. Práctica y Evaluación comparten lenguaje visual, pero no política de feedback, bloqueo o persistencia.
5. El resultado histórico se presenta desde el registro inmutable y conserva revisión-only.
6. El Plumón y cualquier edición por regiones se reservan a un futuro módulo de Testado, fuera de Mesa 1.

`GATE_8E_DESIGN=PASS` significa que el concepto, cobertura, wireframes y límites están listos para revisión visual/arquitectónica. No significa que la UX esté implementada ni validada con usuarios.
