# Defensor Garante v1 — Plan maestro de implementación

> **Para ejecución futura con Codex:** este documento organiza el desarrollo. No autoriza por sí mismo cambios fuera de los planes detallados aprobados para cada fase.

**Objetivo:** construir Defensor Garante v1 como simulador profesional web, determinista y modular, compuesto por tres mesas: Unidad de Transparencia, Análisis/Comité y Autoridad Garante.

**Arquitectura:** aplicación web React/TypeScript con separación estricta entre interfaz, motor de juego, CaseBank, Knowledge Core y motor de evaluación. La primera versión funcionará sin backend obligatorio y sin Docker.

**Stack previsto:** React, TypeScript, Vite, Vitest, Playwright, persistencia local mediante adaptador y React Three Fiber/Three.js únicamente para la ambientación que realmente lo justifique.

**Especificación de referencia:**  
`docs/specs/2026-10-22-defensor-garante-v1-spec.md`

---

# 1. Restricciones globales

Todo el desarrollo deberá respetar estas reglas.

- No Docker durante el desarrollo cotidiano.
- No backend obligatorio para v1.
- No PostgreSQL, Redis, Celery ni Django en la Fundación.
- No IA generativa para calificar decisiones.
- El motor de evaluación será determinista.
- Casos y personajes exclusivamente sintéticos.
- La interfaz no podrá revelar las respuestas evaluables.
- Documentos y trabajo jurídico deberán permanecer en 2D.
- 3D/2.5D se utilizará únicamente para entorno, navegación y ambientación.
- Las reglas normativas estarán separadas de la interfaz.
- Cada caso será versionado.
- Cada Knowledge Bundle será versionado.
- Una regla no aprobada no podrá participar en evaluación formal.
- Una decisión presentada en Modo Evaluación será inmutable.
- Práctica y Evaluación compartirán el mismo motor jurídico.
- No habrá ranking público.
- El tiempo no afectará inicialmente la calificación.
- Todos los cambios deberán desarrollarse mediante pruebas y commits pequeños y verificables.
- La especificación funcional/arquitectónica prevalece sobre los planes cuando exista contradicción.

---

# 2. Riesgos que deben vigilarse durante todo el proyecto

## Riesgo 1 — La interfaz revela respuestas

Una región sensible, un cursor, un hover, un color o una animación podría delatar qué debe seleccionarse.

**Control:** pruebas visuales y de interacción específicas.

## Riesgo 2 — La misma decisión produce resultados distintos

Una regla contextual mal implementada podría volver no determinista el motor.

**Control:** pruebas con caso, Knowledge Bundle, decisiones y seed reproducibles.

## Riesgo 3 — Cambiar legislación obliga a modificar la UI

Esto significaría que Knowledge Core y presentación quedaron acoplados.

**Control:** ninguna regla sustantiva debe vivir en componentes visuales.

## Riesgo 4 — El usuario puede modificar una evaluación ya presentada

Es una regresión especialmente crítica.

**Control:** bloqueo de estado en motor, persistencia y UI; no sólo ocultar botones.

## Riesgo 5 — Se duplica una penalización

Un mismo error puede afectar varias competencias sin que la puntuación global lo castigue varias veces artificialmente.

**Control:** motor de scoring centralizado y pruebas específicas de agregación.

---

# 3. Estrategia de construcción

El orden será:

**Núcleo primero.**

Después:

**Mesas.**

Después:

**experiencia visual.**

Nunca al revés.

La secuencia general será:

1. Fundación técnica.
2. Dominio y máquinas de estado.
3. Knowledge Core.
4. CaseBank.
5. Motor de evaluación.
6. Mesa 1.
7. Mesa 2.
8. Mesa 3.
9. Práctica/Evaluación/resultados.
10. Experiencia visual.
11. Integración del banco de casos.
12. Acceptance test completo.

---

# 4. Planes derivados

La implementación no se ejecutará íntegramente desde este documento.

Se desarrollará mediante seis planes específicos.

---

# 5. PLAN 1 — Fundación y motor común

**Archivo:**

`docs/superpowers/plans/2026-10-22-defensor-foundation.md`

Debe producir una aplicación mínima capaz de:

- iniciar;
- cargar un expediente sintético;
- manejar estados;
- cargar un Knowledge Bundle;
- cargar un CaseDefinition;
- ejecutar una decisión;
- producir un resultado determinista;
- guardar una sesión local;
- restaurarla.

## Incluye

- estructura inicial del repositorio;
- React/Vite/TypeScript;
- Vitest;
- Playwright;
- modelo de dominio;
- máquinas de estado;
- Knowledge Core;
- CaseBank;
- Evaluation Engine;
- session seed;
- persistencia local mediante adaptador;
- versionado;
- validadores;
- auditoría de reglas.

## No incluye

- Mesa 1 completa;
- documentos visuales;
- plumón;
- Comité;
- recurso;
- 3D.

## Gate de salida

El motor debe poder evaluar mediante pruebas un caso abstracto sin depender de React.

---

# 6. Modelo de dominio de Fundación

Como mínimo deberán existir conceptos equivalentes a:

- CaseDefinition
- CaseVersion
- KnowledgeBundle
- LegalSource
- LegalReference
- InterpretiveCriterion
- Rule
- Competency
- Decision
- EvaluationResult
- Session
- SessionSeed
- CaseSnapshot
- PlayerMode
- CaseState
- SubmissionState

Los nombres finales deberán fijarse en el plan técnico detallado y permanecer estables salvo razón justificada.

---

# 7. Separación obligatoria del motor

Debe ser posible conceptualmente ejecutar:

**caso + reglas + decisiones**

y obtener:

**resultado**

sin importar si existe:

- React;
- Three.js;
- navegador;
- animación;
- formulario visual.

Ésta será una condición de arquitectura, no una preferencia.

---

# 8. PLAN 2 — Mesa 1: Unidad de Transparencia

**Archivo futuro:**

`docs/superpowers/plans/2026-10-22-defensor-mesa-1.md`

Debe implementar el ciclo:

**recepción**

→ comprensión

→ aclaración

→ competencia

→ información publicada

→ turnado

→ búsqueda

→ respuesta de áreas.

## Mecánicas mínimas

- bandeja de solicitud;
- lectura;
- identificación del objeto;
- necesidad o no de aclaración;
- competencia total/parcial/incompetencia;
- orientación;
- selección de áreas;
- resultado de búsqueda;
- detección de respuesta insuficiente.

## Pruebas críticas

- aclaración necesaria;
- aclaración innecesaria;
- incompetencia total;
- competencia parcial;
- información publicada;
- turnado incompleto;
- turnado suficiente;
- búsqueda insuficiente;
- varias áreas competentes.

## Gate de salida

Debe poder completarse un expediente exclusivamente de Mesa 1 desde recepción hasta respuesta.

---

# 9. PLAN 3 — Mesa 2: Análisis documental y Comité

**Archivo futuro:**

`docs/superpowers/plans/2026-10-22-defensor-mesa-2.md`

Será el bloque funcional más delicado de v1.

Debe implementar:

- representación documental;
- regiones semánticas invisibles;
- selección manual;
- plumón;
- clasificación contextual;
- versión pública;
- testado indebido;
- omisión de testado;
- inexistencia;
- resultado cero;
- expresión documental;
- reserva básica;
- prueba de daño;
- Comité.

---

# 10. Documento como fuente de verdad visual

La representación deberá separar:

**contenido visible**

de:

**metadata jurídica invisible**.

Una región podrá conocer internamente:

- fieldId;
- semanticType;
- geometry;
- context;
- expectedAction;
- ruleId;
- redactionLabel.

Pero esa metadata nunca podrá hacerse visible indirectamente al jugador.

---

# 11. El plumón será probado antes de embellecerlo

Antes de implementar animaciones deberá demostrarse:

- selección libre;
- regiones ocultas;
- detección de intersecciones;
- selección parcial;
- selección en espacio vacío;
- selección de varias regiones;
- selección mixta pública/protegida;
- snap cuando corresponda;
- testado visual irreversible dentro de la simulación.

Sólo después se trabajará la presentación.

---

# 12. Comité

El Comité debe reutilizar el mismo expediente.

No será un cuestionario separado.

Debe recibir:

- propuesta del área;
- documentos;
- fundamentos;
- criterios;
- contexto.

Y permitir:

- confirmar;
- modificar;
- revocar.

## Gate de salida del Plan 3

Debe poder ejecutarse íntegramente:

**documento → análisis → versión pública → Comité → decisión.**

---

# 13. PLAN 4 — Mesa 3: Autoridad Garante

**Archivo futuro:**

`docs/superpowers/plans/2026-10-22-defensor-mesa-3.md`

Debe construir un flujo distinto a las mesas anteriores.

El jugador recibe un expediente ya procesado.

## Flujo

recurso

→ preanálisis

→ admisión / prevención / desechamiento

→ identificación de agravios

→ estudio del expediente

→ pruebas y alegatos

→ cierre

→ resolución

→ cumplimiento.

---

# 14. Revisión imparcial

La Mesa 3 deberá poder revisar decisiones producidas por Mesa 1 y Mesa 2.

Esto implica una regla arquitectónica:

**las decisiones previas deben quedar registradas como datos estructurados, no sólo reflejadas visualmente.**

La Autoridad Garante deberá poder inspeccionar:

- decisión original;
- fundamento;
- documento original;
- versión pública;
- resolución del Comité;
- respuesta enviada.

---

# 15. Resolución

La construcción de resolución deberá ser estructurada.

No se pretende que la persona escriba libremente una resolución completa.

Debe trabajar con:

- agravios;
- hechos;
- valoración;
- fundamento;
- sentido;
- efectos.

## Gate de salida

Un expediente longitudinal podrá recorrer:

**Mesa 1 → Mesa 2 → respuesta → recurso → Mesa 3 → cumplimiento.**

---

# 16. PLAN 5 — Modos de juego, progresión y experiencia visual

**Archivo futuro:**

`docs/superpowers/plans/2026-10-22-defensor-experience.md`

Debe implementar finalmente:

## Práctica

- ayudas;
- pistas;
- Lupa Jurídica;
- retroalimentación;
- replay.

## Evaluación

- ausencia de ayudas;
- snapshots;
- bloqueo;
- seed;
- sesión reproducible;
- resultados finales;
- revisión read-only.

## Resultados

- puntuación global;
- perfil de competencias;
- hallazgos;
- retroalimentación jurídica.

---

# 17. Visualización

Sólo después de que las tres mesas funcionen correctamente comenzará la ambientación completa.

Orden:

1. UI funcional.
2. Documentos.
3. Transiciones.
4. Ambientación 2.5D.
5. NPC.
6. 3D donde sea útil.
7. pulido.

No se construirá primero un entorno visual complejo para después intentar insertar el procedimiento.

---

# 18. Regla de rendimiento

La experiencia 3D deberá ser opcional desde arquitectura.

Si un dispositivo no puede ejecutarla adecuadamente, debe ser posible ofrecer una experiencia reducida sin alterar el caso ni su evaluación.

El Knowledge Core nunca deberá depender de WebGL.

---

# 19. PLAN 6 — CaseBank v1 e integración final

**Archivo futuro:**

`docs/superpowers/plans/2026-10-22-defensor-casebank-v1.md`

Este plan será principalmente de contenido y validación.

Debe integrar un mínimo baseline de doce casos aprobados.

Familias iniciales:

1. Nómina.
2. Prestación de servicios.
3. Título/perfil profesional.
4. Beca.
5. Viáticos.
6. Proveedor persona moral.
7. Currículum.
8. Comprobación de gastos.
9. Padrón de apoyos.
10. Expediente laboral.
11. Acta o resolución administrativa.
12. Procedimiento con datos de terceros.

El número de casos no debe sacrificar validación normativa: los casos no aprobados permanecerán como `PRACTICE_ONLY` hasta estar listos para evaluación formal.

---

# 20. Caso longitudinal obligatorio

Uno de los expedientes será el **caso de referencia**.

Debe recorrer las tres mesas.

Como candidato inicial:

## Contratación de servicio

porque permite trabajar:

- competencia;
- búsqueda;
- contratación;
- recursos públicos;
- proveedor;
- datos personales;
- firma;
- información bancaria;
- versión pública;
- Comité;
- posible inconformidad;
- recurso;
- cumplimiento.

Este expediente podrá convertirse en el primer golden case jurídico del producto una vez validado normativamente.

---

# 21. Golden cases

Además del caso longitudinal, deberán existir casos canónicos utilizados para regresión.

Un golden case contiene:

- versión fija;
- bundle fijo;
- seed fijo;
- decisiones conocidas;
- resultado esperado.

Cualquier modificación del motor deberá pasar nuevamente estos casos.

Su función será detectar que una mejora visual o técnica cambió accidentalmente una decisión jurídica.

---

# 22. Política TDD

Cada funcionalidad seguirá el ciclo:

**prueba que falla**

→ implementación mínima

→ prueba verde

→ refactor

→ suite focal

→ commit.

No se aceptará:

> “Lo implementé y después escribí unas pruebas.”

Especialmente en:

- evaluación;
- state machines;
- testado;
- scoring;
- versionado;
- inmutabilidad.

---

# 23. Política de commits

Los commits deberán representar cambios verificables y pequeños.

Ejemplos conceptuales:

- `feat: add case state machine`
- `feat: add knowledge bundle validation`
- `feat: add deterministic session seed`
- `feat: add routing decisions`
- `feat: add semantic redaction regions`
- `feat: add committee review`
- `feat: add review proceeding state machine`

No se recomienda un único commit:

`feat: implement Defensor Garante`

---

# 24. Revisión entre planes

Al finalizar cada plan:

1. suite focal verde;
2. suite global verde;
3. revisión de especificación;
4. revisión arquitectónica;
5. commit limpio;
6. checkpoint.

Sólo entonces se inicia el siguiente.

---

# 25. Orden exacto de implementación

## Fase A

Fundación.

## Fase B

Mesa 1.

## Fase C

Mesa 2.

## Fase D

Mesa 3.

## Fase E

Práctica / Evaluación / experiencia visual.

## Fase F

CaseBank completo e integración.

No ejecutar Mesa 1, Mesa 2 y Mesa 3 en paralelo al inicio porque comparten contratos que todavía no existirán.

---

# 26. Primer milestone jugable

No esperaremos hasta tener todo terminado.

El primer milestone funcional importante será:

> **Una solicitud sintética entra a Mesa 1, se procesa, pasa a Mesa 2, se genera una respuesta y termina correctamente.**

Todavía sin 3D.

Eso permitirá comprobar que la arquitectura representa realmente el procedimiento.

---

# 27. Segundo milestone

> **El expediente anterior genera una inconformidad y puede llegar hasta una resolución de Mesa 3.**

En ese momento Defensor Garante tendrá por primera vez su ciclo completo.

---

# 28. Tercer milestone

> **Modo Práctica y Modo Evaluación producen experiencias diferentes utilizando exactamente el mismo motor jurídico.**

Aquí podrá afirmarse que existe una plataforma de aprendizaje y no sólo una simulación lineal.

---

# 29. Cuarto milestone

> **Doce casos aprobados funcionan dentro del mismo motor sin código específico por expediente.**

Éste será uno de los criterios arquitectónicos más importantes.

No debe ocurrir:

`if caseId === "nomina"...`

`if caseId === "beca"...`

Las peculiaridades jurídicas deben provenir de datos, reglas y contexto.

---

# 30. Quinto milestone

> **La experiencia 2.5D/3D envuelve al producto sin modificar el comportamiento jurídico.**

Esto demuestra que experiencia visual y motor permanecen desacoplados.

---

# 31. Knowledge Core y criterios interpretativos

El Knowledge Core deberá respetar íntegramente la taxonomía y política establecidas en la especificación v1.

Cuando exista discrepancia entre este plan, un plan detallado y la especificación, prevalece la especificación.

En particular, el ciclo de vida canónico de criterios interpretativos deberá poder representar:

- `CURRENT_CRITERION`
- `LEGACY_CRITERION_STILL_APPLICABLE`
- `LEGACY_CRITERION_REQUIRES_REVIEW`
- `SUPERSEDED_CRITERION`
- `CONFLICTING_CRITERION`
- `RETIRED_CRITERION`

La antigüedad de un criterio no constituye por sí sola causa de descarte.

Los fundamentos históricos deben conservarse para trazabilidad y podrán vincularse a fundamento jurídico vigente cuando corresponda.

No se realizará conversión automática de numeración de artículos entre regímenes legales.

---

# 32. Trazabilidad jurídica

Toda decisión evaluable deberá poder reconstruir conceptualmente:

**Decision**

→ **Rule**

→ **InterpretiveCriterion**, cuando corresponda

→ **LegalReference**

→ **LegalSource**

No podrá existir una respuesta evaluable correcta únicamente porque esté codificada de forma oculta dentro de un componente o caso.

---

# 33. Estados de reglas

Los estados de elegibilidad de reglas deberán diferenciar como mínimo:

- `APPROVED_FOR_EVALUATION`
- `PRACTICE_ONLY`
- `PENDING_CANONICAL_VERIFICATION`
- `CONFLICT`

Una regla no aprobada para evaluación formal nunca deberá afectar el resultado formal.

Un conflicto deberá impedir que el elemento correspondiente sea utilizado como fundamento evaluable hasta su resolución.

---

# 34. Definition of Done de Defensor Garante v1

La v1 podrá considerarse completa únicamente cuando:

- las tres mesas funcionen;
- exista ciclo completo;
- existan Práctica y Evaluación;
- las decisiones evaluadas sean inmutables;
- exista el CaseBank baseline;
- exista al menos un caso longitudinal;
- todas las reglas de evaluación estén trazadas;
- ninguna regla pendiente puntúe;
- los golden cases sean reproducibles;
- los resultados sean deterministas;
- el perfil de competencias funcione;
- no existan ayudas visuales involuntarias;
- los datos sean sintéticos;
- el producto funcione sin Docker como requisito cotidiano;
- pueda compilarse como aplicación web estática;
- pueda desplegarse como preview web;
- las pruebas funcionales principales estén verdes.

---

# 35. Lo que Codex NO debe hacer al comenzar

Codex no deberá:

- crear Docker Compose;
- crear Django;
- instalar PostgreSQL;
- instalar Redis;
- crear autenticación institucional;
- diseñar doce casos antes de tener motor;
- construir el 3D antes de las mesas;
- implementar reglas jurídicas dentro de componentes React;
- inventar fundamentos;
- llenar huecos normativos mediante supuestos;
- añadir IA generativa;
- cambiar la especificación silenciosamente.

Si detecta una contradicción entre especificación y ejecución deberá resolverla conforme a la especificación y registrar el `Ruling` correspondiente.

---

# 36. Primer plan a ejecutar

El primer plan operativo es:

`docs/superpowers/plans/2026-10-22-defensor-foundation.md`

Ese documento baja la **Fase A — Fundación** a tareas TDD pequeñas y verificables.

La creación física del producto debe seguir ese plan.

---

# 37. Estado del proyecto al aprobar este documento

ESPECIFICACIÓN  
**APROBADA**

PLAN MAESTRO  
**APROBADO**

PLAN DETALLADO DE FUNDACIÓN  
**APROBADO**

CÓDIGO  
**NO INICIADO**

IMPLEMENTACIÓN  
**LISTA PARA INICIAR EN WORKTREE AISLADO**

La Fase A debe ejecutarse exclusivamente desde su rama y worktree preparados.