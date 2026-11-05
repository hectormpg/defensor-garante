# Wireframes conceptuales Gate 8E

**Estado:** propuesta para evaluación visual. No representa funciones terminadas.
**Notación:** `[A]` acción, `( )` selección, `✓` registro confirmado, `→ oficina` transición posterior al éxito del controller.

## 1. Recepción Golden

### Escritorio

```text
┌ Expediente activo · INTRODUCTORY · Recepción · En borrador ───────┐
│ 01 Recepción   02 Turnado   03 Búsqueda   04 Salida                 │
├────────────────────────────────────┬───────────────────────────────┤
│ SOLICITUD / DOCUMENTO               │ HERRAMIENTAS                  │
│ Folio + título                      │ Identificar información      │
│ texto íntegro, zoom/lectura         │ [tarjetas por componente]    │
│                                     │ Aclaración [opciones]         │
│ cita seleccionada → nota personal   │ Competencia [opciones]       │
│                                     │ Publicación [opciones]        │
│                                     │ Borrador · 4 valoraciones     │
├────────────────────────────────────┴───────────────────────────────┤
│ [Volver a oficina]                         [Revisar decisiones]   │
└───────────────────────────────────────────────────────────────────┘
Revisión: cuatro valoraciones + [Editar] + [Seguir revisando]
        + [Confirmar registro]
Tras controller OK: ✓ Recepción registrada → oficina → siguiente etapa
```

### Móvil (390 px)

```text
┌ Golden · Recepción · Borrador ───┐
│ Etapas 1/4   [Expediente: abrir] │
│ [Documento][Trabajo][Notas][Revisar]
│ Herramienta: Identificar         │
│ Grupo 1 [seleccionar]            │
│ Grupo 2 [seleccionar]            │
│ Aclaración [elegir valoración]   │
│ Competencia [elegir valoración]  │
│ Publicación [elegir valoración]  │
│ Borrador: 3/4 completos          │
│ [Revisar decisiones]             │
└──────────────────────────────────┘
Documento abre como panel; al volver se conserva draft.
```

**Ya existe:** la slice C8.2 del caso Golden: documento, herramientas, notas, resumen, confirmación, modo EVALUATION sin feedback anticipado.
**Propuesto:** shell compacto para escritorio+móvil y paneles simultáneos/secuenciados sin depender de pestañas que oculten contexto; reutilizar sólo contratos actuales. La ilustración no introduce nueva mecánica ni pistas.

## 2. Recepción Foundational

### Escritorio

```text
┌ Expediente FOUNDATIONAL · Recepción · Evaluación/Práctica ─────────┐
│ Documento de solicitud     │ Componentes solicitados              │
│ Hechos del expediente      │ ( ) grupo A  ( ) grupo B  ( ) grupo C │
│ ficha de fuente pública    │ aclaración · competencia · publicación│
│ [abrir documento completo] │ Borrador / revisión / registrar        │
└────────────────────────────┴───────────────────────────────────────┘
```

### Móvil

```text
┌ Foundational · Recepción ──┐
│ [Solicitud: abrir]         │
│ [Trabajo] [Revisión]       │
│ Componentes solicitados   │
│ [ ] Instrumentos ...       │
│ [ ] Cortes por ciclo       │
│ [ ] Conciliación ...       │
│ Hechos disponibles         │
│ Aclaración ▾ Competencia ▾ │
│ Publicación ▾              │
│ [Revisar y registrar]      │
└───────────────────────────┘
```

**Ya existe:** Foundational usa `RequestTriageTask` tradicional; el artefacto y las etiquetas hechos se construyen desde el caso sintético.
**Propuesto:** misma identidad de carpeta y navegación, más jerarquía documental y visibilidad de contexto. No mostrar resultados de ambos ciclos si pertenecen a etapa de Búsqueda; no copiar layout Golden como un caso distinto con respuestas idénticas.

## 3. Turnado

### Escritorio

```text
┌ Expediente · Turnado · En borrador ─────────────────────────────────┐
│ hechos relevantes / documento de solicitud                         │
├──────────────────────────┬─────────────────────────────────────────┤
│ Directorio del caso      │ Hoja de distribución                    │
│ [Unidad A] [Asignar]     │ Solicitud → Unidad A [quitar]            │
│ [Unidad B] [Asignar]     │ Solicitud → Unidad B                     │
│ [Unidad C] [Asignar]     │ Selecciones: borrador                     │
│                          │ [Revisar turnado]                         │
└──────────────────────────┴─────────────────────────────────────────┘
Review → editar/unidades → confirmar registro → ✓ Turnado → oficina
```

### Móvil

```text
┌ Turnado · En borrador ─────┐
│ [Solicitud: consultar]     │
│ Directorio                 │
│ Unidad A [Agregar/quitar]  │
│ Unidad B [Agregar/quitar]  │
│ Unidad C [Agregar/quitar]  │
│ Asignadas (2)              │
│ [Revisar asignación]       │
└────────────────────────────┘
```

**Ya existe:** `RoutingTask`, opciones multiselección, registro explícito; no Gate 8C.2.
**Propuesto:** directorio visual y recibo del registro. No importar las áreas administrativas del legado.

## 4. Búsqueda

### Escritorio

```text
┌ Expediente · Búsqueda · Evidencia recibida ────────────────────────┐
│             CICLO A                         CICLO B                 │
│ Solicitado  [registro]                  [registro]                  │
│ Localizado  documento visible           no consta en evidencia      │
│ Pendiente   [según dato observado]      [según dato observado]      │
├─────────────────────────────┬──────────────────────────────────────┤
│ Visor de documento          │ Estado de búsqueda                   │
│ [abrir / zoom / páginas]    │ suficiencia / faltante / acción      │
│                             │ [Revisar y registrar]                 │
└─────────────────────────────┴──────────────────────────────────────┘
Si recovery condiciona un archivo: no mostrarlo antes de acción registrada.
```

### Móvil

```text
┌ Búsqueda · Expediente ──────┐
│ [Ciclo A] [Ciclo B]         │
│ Solicitado                  │
│ Localizado                  │
│ No acreditado en respuesta  │
│ [Documento: abrir]          │
│ Suficiencia [seleccionar]   │
│ Brecha [seleccionar]        │
│ Próxima actuación [elegir]  │
│ [Revisar]                   │
└─────────────────────────────┘
```

**Ya existe:** `SearchAssessmentTask`, brechas y acciones; Recovery revela evidencia sólo conforme al `SearchRecoveryCapability`.
**Propuesto:** tablero de evidencia comparativa, especialmente Foundational por ciclo. Estados “no localizada”/“faltante” sólo si la documentación visible lo sustenta; no deducir ausencia de un control de UI.

## 5. Salida

### Escritorio

```text
┌ Expediente · Salida · Preparación ─────────────────────────────────┐
│ Registro de Recepción ✓     Turnado ✓     Búsqueda ✓/pendiente     │
├───────────────────────────────┬────────────────────────────────────┤
│ Documentos disponibles        │ Actuación de salida                │
│ Fuentes y hechos registrados  │ opción contextual permitida        │
│ [ver documento]               │ [ ] preparar respuesta              │
│                               │ [ ] ampliar búsqueda                 │
│                               │ [ ] continuar análisis sustantivo    │
│                               │ [Revisar coherencia y registrar]     │
└───────────────────────────────┴────────────────────────────────────┘
```

### Móvil

```text
┌ Salida · Expediente ─────────┐
│ Recibido → Turnado → Búsqueda│
│ [Ver evidencia/documento]    │
│ Actuación disponible         │
│ ( ) opción según estado      │
│ ( ) opción según estado      │
│ [Revisar]                    │
└──────────────────────────────┘
```

**Ya existe:** `ResponseDecisionTask`; opciones filtradas por `caseState` en Práctica y por contrato de evaluación.
**Propuesto:** preparación visual con vínculos de vuelta a evidencia y decisiones previas. No redactar una respuesta jurídica ni inventar fundamentos/documentos.

## 6. Resultado final

### Escritorio

```text
┌ Resultado / Dictamen de aprendizaje · SOLO LECTURA ────────────────┐
│ Resultado y puntuación (si aplica)                                 │
│ Resolución correcta / Error profesional principal                  │
│ Consecuencia relacionada (causal, no duplicada)                    │
│ Aspecto a reforzar                                                 │
├────────────────────────────────────────────────────────────────────┤
│ [Detalle de decisiones] [Fundamentos y trazabilidad] [Revisar fase]│
│ versiones · seed · IDs · registro inmutable                         │
│ [Volver a oficina]                                                  │
└────────────────────────────────────────────────────────────────────┘
```

### Móvil

```text
┌ Resultado · Solo lectura ─────┐
│ Resultado / puntuación         │
│ Error principal                │
│ Consecuencia relacionada       │
│ Qué reforzar                   │
│ [Decisiones] [Fundamentos]     │
│ [Revisar etapa]                │
│ [Volver a oficina]             │
└────────────────────────────────┘
```

**Ya existe:** `ResultReview` conserva propósito, resultado, causalidad, etapa y detalle de auditoría/registro histórico.
**Propuesto:** encuadre editorial de dictamen y divulgación progresiva compatible con esa fuente; no portar puntuación o el modelo de `EvaluationSummary`/`GlobalResults` antiguo.

## Estados que comparten los seis wireframes

1. **Seleccionado:** estado distinguible por icono/borde/texto, sin señal de acierto.
2. **Revisión:** vista compacta de lo que se va a registrar; “Editar” retorna al grupo exacto; cancelar no borra draft/notas.
3. **Registro:** mensaje de confirmación irreversible sólo para Evaluación; en Práctica se comunica el alcance de feedback real disponible.
4. **Transición:** recibo de éxito sólo después de aceptar y persistir controller/almacenamiento; luego retorno al diorama y siguiente acción derivada del estado.
5. **Error:** conservar draft, anunciar fallo y permitir reintento; no simular que hubo registro.
