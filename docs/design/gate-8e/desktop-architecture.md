# Arquitectura propuesta del escritorio común

## Modelo de experiencia

La oficina diorama contesta “dónde está el trabajo”; cada espacio profesional contesta “qué acción realizar y con qué evidencia”. La salida de una estación debe volver a la oficina mediante la transición dirigida ya existente, actualizar el estado visible desde el controller y mantener el siguiente paso comprensible.

### Composición conceptual

```text
Mesa1Experience / controller existente
└── OfficeDiorama (seis hotspots; punto de entrada y retorno)
    └── ProfessionalDeskShell (contexto compartido, sin reglas)
        ├── DossierHeader       folio, caso, modo y etapa; estado derivado
        ├── DocumentViewport    fuente completa + controles de lectura
        ├── StageWorkspace      herramienta/interacción propia de la etapa
        ├── PersonalEvidence    notas locales del participante, si aplica
        ├── DraftReview         borrador registrable + vuelta a editar
        ├── RegisterCommand     entrega explícita al callback/controller
        └── TransitionReceipt   confirmación de registro y retorno a oficina
ResultReview / review-only     resultado y registro histórico inmutable
```

Esto es una separación de responsabilidades propuesta, no nombres de archivos aprobados. El diseño final debe adaptarse a los límites reales de módulos y contratos al planear una vertical slice.

## Componentes y contratos

| Pieza propuesta | Responsabilidad visual/interactiva | Fuente de verdad / límite |
|---|---|---|
| `DossierHeader` | Carpeta con título, folio, modo, etapa, versión/estado permitidos y recorrido de etapas | Props derivadas del attempt y estado del controller. No inferir registro de una etiqueta CSS |
| `DocumentViewport` | Papel/documento, lectura completa, navegación/zoom si contenido y longitud lo justifican, estados de carga/error | Recibe `CaseDefinition`/documentos actuales. No edita texto de fuente ni revela evidencia futura |
| `StageWorkspace` | Interacción específica (identificar, asignar, valorar, preparar) | Conserva Draft types, validaciones de UI y callbacks existentes. No contiene scoring/reglas |
| `ContextualToolRail` | Acciones propias de la etapa, instrucciones no jurídicas y estados disponibles | La elegibilidad para acción proviene del modo/controller; no portar `ClueModal` ni Plumón |
| `PersonalEvidenceTray` | Citas/notas redactadas por jugador y relación opcional con valoración | Sólo estado local de C8.2 mientras viva la etapa. No se guarda con decisión salvo futura aprobación explícita |
| `DecisionDraftPanel` | Mostrar qué está seleccionado, pendiente y listo para revisión | Derivado del draft actual, nunca de valores esperados |
| `DecisionReview` | Revisión compacta; acción Editar devuelve a la herramienta; cancelar conserva draft | Estado de borrador existente |
| `RegistrationAction` | Confirmación semántica final; diferencia “registrar” de seleccionar | Invoca callback ya conectado a controller. El controller valida secuencia, modalidad y bloqueos |
| `RegistrationReceipt` | Feedback de acción efectiva, decisión registrada y siguiente acción/retorno dirigido a oficina | Se muestra sólo después de aceptar/persistir el controller. Si almacenamiento falla, mostrar error recuperable, no éxito |
| `ResultDictamen` | Resultado principal claro, error causal, consecuencia y orientación; detalle trazable secundario | `ResultReview`/record inmutable existente; no recalcula score desde UI ni permite editar |

## Dos distribuciones responsivas

### Escritorio (≥ 900 px)

Carpeta/contexto en franja compacta; el documento usa aproximadamente 45–55% del área disponible a la izquierda; estación ocupa derecha. Las herramientas pueden ser una barra horizontal sobre ambos paneles. La revisión del borrador aparece como panel lateral o diálogo accesible, no como formulario largo. Scroll independiente sólo dentro del documento y de listas cuando exceden el espacio.

### Móvil (≤ 700 px)

Encabezado compacto con expediente/etapa persistente; navegación por espacios Documento, Trabajo, Notas (si hay) y Revisión. Un acceso al documento está disponible desde toda herramienta sin borrar selección. Formas de decisión se muestran por grupos cortos con acordeón/stepper semántico si la legibilidad lo requiere; el resumen y diálogo tienen scroll interno. No confiar en hover, puntero, color o arrastre. Reducir motion según preferencias del sistema.

Entre 701–899 px priorizar el panel Trabajo, conservar botón de volver al documento y permitir scroll interno sin overflow horizontal.

## Estado y comportamiento

1. **Controller:** attempt, modo, etapa disponible, decisions submitted, bloqueo, evaluación y resultado. Única autoridad funcional.
2. **Draft local:** selecciones aún editables y cancelación sin pérdida. Debe permanecer separado del registro.
3. **Notas locales:** mismas condiciones documentadas por Gate 8C.2: herramienta del jugador, no puntuada ni persistida actualmente.
4. **Registro:** callback controller acepta/rechaza. El shell no marca “registrado” hasta que la llamada termine con éxito.
5. **Transición:** usar el punto de interacción y cámara dirigida existentes. El recibo sólo refuerza continuidad; no crea otra ruta/navegación.
6. **Error de persistencia:** mantener decisión no registrada si el controller/storage no confirmó; informar próximo paso y permitir reintento sin duplicar decisión.
7. **Revisión-only:** shell con datos deshabilitados; enlaces a decisiones y detalle del resultado sólo navegan el historial inmutable.

## Sistemas visuales compartidos

- Azul institucional `#0A263D`: chrome/estructura/acciones secundarias.
- Amarillo `#FFD300`: foco, selección activa y acción primaria, con borde/ícono/texto adicional.
- Oro `#8C6E39`: pestañas de expediente, divisores, marcos y acento.
- Papel claro en fuente; madera sólo como plano/acento de apoyo, cuidando contraste.
- Documento con serif de lectura cuando aumente sensación editorial; controles con sans legible.
- Estados nombrados además de color: Pendiente, En borrador, Lista para revisión, Registrada, Sólo lectura.
- Movimiento breve de confirmación y transición; `prefers-reduced-motion` debe reducirlo.

El arte 3D aprobado no forma parte del rediseño de interfaz; el escritorio 2D debe sentirse vecino del diorama, no simular una nueva oficina ni ocultar los hotspots.

## Variantes de actividad (sin cuestionario genérico)

- **Recepción:** documento de solicitud y hechos como fuente; herramientas para identificar grupos de información, aclaración, competencia y publicación. En Foundational, presentar evidencia/ciclos como contenido de la solicitud sin exponer la respuesta esperada.
- **Turnado:** directorio/áreas como objetos de asignación; una vista de flujo indica quién recibiría el expediente al seleccionar, sin afirmar responsabilidades reales fuera del caso.
- **Búsqueda:** tablero por componente/periodo/ciclo con estados documentales cuya fuente sea evidencia visible. Para Foundational, comparar ambos ciclos lado a lado. Para Triplex, revelar evidencia condicionada sólo después de la acción registrada que la autoriza.
- **Salida:** mesa de preparación de actuación: contexto/resumen de registros previos y opciones disponibles por contrato. No generar oficio jurídico de contenido inventado ni sugerir respuesta correcta.
- **Resultado:** dictamen con resultado/error causal/consecuencia en primer nivel y detalle jurídico/auditoría secundaria desde `ResultReview`.

La selección de estación sigue usando los seis hotspots existentes. Las estaciones de Entrada/mesa/biblioteca/oficina que no representan una de las cuatro etapas pueden conservar función de contexto/consulta existente; no se convierten en accesos paralelos al flujo.
