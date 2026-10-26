# Arquitectura de Foundation

## Alcance implementado

Foundation proporciona contratos de dominio, validación de conocimiento y casos, evaluación determinista, persistencia local de sesiones y un shell visual sintético. El fixture golden sólo verifica la arquitectura; sus fuentes y proposiciones no son autoridades jurídicas. No se implementan las Mesas 1, 2 ni 3.

## Responsabilidades y dependencias

- `domain`: identificadores tipados, versiones, modos, sesiones, estados de envío y decisiones inmutables. No depende del navegador ni de React.
- `knowledge`: fuentes, referencias, criterios, reglas y Knowledge Bundles versionados. Valida referencias, competencias, unicidad y fingerprint. No depende de React.
- `cases`: definición, compatibilidad con bundle y snapshot inmutable. No depende de React.
- `engine`: PRNG seedable, evaluación de reglas, trazas y scoring. No depende de React ni de APIs del navegador.
- `persistence`: contrato `SessionStore`, envelope con schema versionado y adaptador de `localStorage`.
- `audit`: eventos append-only con secuencia e ID deterministas por sesión.
- `app`: shell React que conecta el fixture, la sesión y el adaptador de persistencia.

El sentido de dependencias es desde la UI hacia los contratos de dominio. Dominio y motor no importan capas de presentación o almacenamiento.

## Ciclo de evaluación

1. Una definición fija el bundle y las reglas aplicables.
2. Al iniciar, se captura un `CaseSnapshot` con versiones, fingerprint, seed y valores sintéticos.
3. Una decisión enviada se compara estructuralmente con el resultado de cada regla aplicable.
4. La traza relaciona decisión, regla, criterio, referencia y fuente.
5. El scorer agrega una vez por decisión, usa pesos de severidad 1/3/5 y produce score global y perfil por competencia.
6. `evaluateSession` sólo produce resultado si el último intento está `COMPLETED`.

Los estados de criterios siguen la taxonomía vinculante de la especificación: `CURRENT_CRITERION`, `LEGACY_CRITERION_STILL_APPLICABLE`, `LEGACY_CRITERION_REQUIRES_REVIEW`, `SUPERSEDED_CRITERION`, `CONFLICTING_CRITERION` y `RETIRED_CRITERION`.

## Persistencia e invariantes

`SessionStore` desacopla la aplicación del medio. El adaptador web serializa envelopes con `SESSION_SCHEMA_VERSION`, valida al guardar y restaurar, y falla ante JSON corrupto o versiones incompatibles. La interfaz impide borrar sesiones `EVALUATION`; el dominio conserva la máquina de estados y rechaza editar una sesión `LOCKED`. La UI sintética guarda aparte el valor artificial elegido para repetir su evaluación tras recargar.

## Versionado y determinismo

Semantic versions identifican bundles y casos; el fingerprint identifica el contenido normativo del bundle. El snapshot exige la versión y fingerprint exactos. El PRNG Mulberry32 recibe una seed de 32 bits. Las evaluaciones y los eventos de auditoría evitan fuentes aleatorias o tiempo implícito; la hora de finalización se recibe como entrada. Scoring usa `SCORING_VERSION` 1.0.0.

## Verificación

La suite cubre contratos unitarios e integración. Playwright prueba el shell en Chromium, incluida la restauración después de recargar. El proyecto se construye con Vite y se ejecuta sin Docker.
