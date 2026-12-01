# Defensor Garante — Diseño funcional y pedagógico v1

**Ámbito:** Mesa 1 y progresión de aprendizaje hasta Autoridad Garante  
**Fecha:** 28 de octubre de 2026  
**Versión:** 1.0  
**Estado:** Diseño conceptual consolidado y aprobado como base para planificación e implementación incremental.

> **Principio rector:** La actividad profesional ES el juego. El valor didáctico debe provenir de comprender, decidir, justificar, testar, revisar y resolver; no de dominar controles de videojuego.

## 1. Propósito y razón de ser

Defensor Garante nace como una **evaluación posterior a una capacitación propia** en transparencia, acceso a la información, protección de datos personales, clasificación, versiones públicas y revisión de actuaciones. Su finalidad no es sustituir la capacitación, sino comprobar si la persona puede transferir lo aprendido a decisiones semejantes a las que enfrentará en el trabajo real.

El producto deberá ser útil principalmente para enlaces, personas de nuevo ingreso al área y, eventualmente, otros perfiles que necesiten practicar o acreditar criterio profesional. La experiencia debe ser atractiva y claramente lúdica, pero accesible para personas que quizá no juegan videojuegos habitualmente.

### 1.1 Objetivos

- Evaluar aplicación práctica de lo aprendido, no memorización de respuestas.
- Desarrollar criterio profesional mediante casos contextualizados y retroalimentación explicativa.
- Medir competencias específicas y detectar áreas de refuerzo individual y grupal.
- Conservar trazabilidad normativa y reproducibilidad de cada evaluación.
- Mantener una experiencia visual de juego institucional sin convertir el proyecto en un desarrollo 3D complejo o costoso.

### 1.2 No objetivos

- No construir un mundo abierto, simulador de movimiento libre o videojuego de acción.
- No evaluar velocidad, destreza con mouse/teclado o capacidad para orientarse en un entorno 3D.
- No utilizar generación libre por IA para crear casos durante una evaluación certificable.
- No incorporar economía de juego, vidas, monedas, loot, armas, rankings públicos ni mecánicas competitivas ajenas al aprendizaje.
- No reemplazar la capacitación inicial por tutoriales extensos dentro del juego.

## 2. Referentes de experiencia

| Referencia | Lección aplicable |
|---|---|
| **Papers, Please** | La interacción profesional y documental constituye el núcleo del juego. El jugador observa, compara y decide; el desplazamiento no compite con la tarea cognitiva. |
| **Death and Taxes** | Una oficina y sus objetos construyen la fantasía de desempeñar un trabajo, mientras que la mecánica principal se mantiene simple, contextual y orientada a decisiones. |
| **Phoenix Wright** | El jugador selecciona lugares, personas u objetos relevantes y el sistema dirige la transición. La complejidad está en examinar, argumentar y decidir, no en recorrer físicamente los trayectos. |

Defensor Garante no busca replicar la estética de estos productos. Su apariencia será propia: oficina elegante, estilizada y coherente, con identidad institucional y una interfaz que siga percibiéndose como juego didáctico.

## 3. Dirección visual y de interacción

### 3.1 Concepto visual

La experiencia principal se define como un **diorama profesional interactivo 2.5D/3D**. La oficina será compacta, elegante y densa en interacciones, con realismo estilizado en lugar de fotorealismo. El avatar y el entorno compartirán el mismo lenguaje visual.

La imagen maestra aprobada para la oficina es [`docs/art/reference/defensor-garante-office-v1.png`](../art/reference/defensor-garante-office-v1.png) (ID `DG-OFFICE-ART-LOCK-001`, SHA-256 `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`). Su contrato visual congelado se documenta en [`2026-11-03-defensor-art-lock-office-v1.md`](2026-11-03-defensor-art-lock-office-v1.md); la imagen no debe alterarse y los escudos dibujados allí no son oficiales.

- Paleta institucional: azul `#0A263D`, amarillo `#FFD300` y oro/café `#8C6E39`, complementados con neutros cálidos.
- Uso de escudos y marcas oficiales únicamente a partir de archivos institucionales originales; no se generarán ni redibujarán aproximaciones de los escudos.
- Oficina inventada y funcional, sin intentar reproducir un edificio real de la Universidad.
- Avatar genérico personalizable: hombre o mujer, variaciones básicas de apariencia y vestimenta profesional neutra y contemporánea.
- Interacciones visualmente discretas: sin halos permanentes, flechas, marcadores invasivos o estética infantil.

### 3.2 Movimiento y cámara: transiciones dirigidas

El usuario **no controlará el caminar del avatar**. Seleccionará un objeto o punto funcional y el sistema realizará una transición breve y dirigida: respuesta sutil del objeto, autoenfoque de cámara, desplazamiento animado del personaje y apertura de la interacción profesional.

| Paso | Comportamiento |
|---:|---|
| 1 | Seleccionar objeto |
| 2 | Respuesta visual sutil |
| 3 | Autoenfoque + animación breve |
| 4 | Tarea 2D/2.5D precisa |
| 5 | Consecuencia y regreso al diorama |

Este patrón descarta tanto **WASD** como **click-to-move con pathfinding real**. La animación existe para conservar inmersión y lectura espacial del procedimiento, pero no forma parte de la evaluación.

### 3.3 Puntos funcionales de Mesa 1

| Punto | Función didáctica |
|---|---|
| Bandeja de solicitudes | Recibir y abrir nuevos casos. |
| Mesa de expediente | Leer, organizar y continuar el caso activo. |
| Directorio / turnado | Identificar áreas competentes y gestionar turnos. |
| Archivo | Consultar antecedentes, documentos recibidos y expresiones documentales. |
| Biblioteca normativa | Consultar fuentes, criterios y apoyo formativo permitido según modo. |
| Salida / notificación | Preparar o formalizar la respuesta y concluir la fase de Mesa 1. |

La oficina deberá evitar espacios decorativos sin función. El usuario debe comprender rápidamente qué representa cada zona y aprender el procedimiento por repetición contextual.

## 4. Mesa 1 — Unidad de Transparencia

Mesa 1 representa el primer rol profesional del recorrido. Su objetivo es que la persona gestione correctamente una solicitud antes de entrar en problemas de testado, clasificación o revisión superior.

### 4.1 Capacidades que debe ejercitar

- Comprender qué se solicita y distinguir información necesaria de ruido narrativo.
- Valorar requisitos, modalidad, accesibilidad y necesidad de aclaración cuando corresponda.
- Determinar competencia, incompetencia notoria o competencia parcial.
- Turnar a todas las áreas razonablemente competentes.
- Valorar la suficiencia de las búsquedas y respuestas de las áreas.
- Identificar información ya publicada y orientar de manera específica.
- Decidir si puede emitirse respuesta directa o si el expediente debe continuar a análisis de Mesa 2.

### 4.2 Bucle de experiencia

| Fase | Qué hace el participante |
|---|---|
| Recepción | Llega una solicitud y se activa la bandeja. |
| Comprensión | El participante lee y determina qué requiere el caso. |
| Gestión | Selecciona áreas, turnos, consultas o actuaciones necesarias. |
| Valoración | Revisa respuestas y evidencia documental. |
| Decisión | Define la salida correcta de Mesa 1. |
| Consecuencia | El sistema registra la actuación y continúa el expediente. |

## 5. Modos pedagógicos: Práctica y Evaluación

| Dimensión | Práctica | Evaluación |
|---|---|---|
| Ayudas | Permitidas; pueden escalar por niveles de apoyo. | No revelan la decisión jurídicamente correcta. |
| Retroalimentación | Inmediata o contextual. | Al concluir el intento. |
| Corrección | Sí; puede corregir y volver a intentar. | No; el envío queda bloqueado e inmutable. |
| Casos | Pueden adaptarse a debilidades detectadas. | Equivalentes por nivel y seleccionados con semilla reproducible. |
| Objetivo | Aprender y mejorar criterio. | Acreditar dominio bajo condiciones comparables. |

### 5.1 Estado de una evaluación

`NOT_STARTED → ACTIVE → SUBMITTED → LOCKED → REVIEW_ONLY → COMPLETED`

Una vez enviado, el intento nunca regresa a estado editable.

La retroalimentación posterior puede mostrar calificación, competencias, errores, gravedad, decisión esperada, fundamento, consecuencia y recomendaciones de refuerzo; sin permitir modificar ninguna actuación del intento original.

## 6. Banco de casos y aleatoriedad controlada

La evaluación debe resistir la memorización. Para ello se utilizará un **Case Bank versionado** compuesto por familias de casos y variantes controladas. No se dependerá de generación libre por IA durante la evaluación.

### 6.1 Principio de variación

Una familia conserva el mismo dominio jurídico, pero puede variar redacción, área, periodo, documentos, combinación de datos, respuestas de las áreas, grado de exhaustividad, existencia parcial, información ya publicada y necesidad de escalar a otras etapas. La variación debe modificar el razonamiento, no limitarse a cambiar nombres o cantidades.

### 6.2 Semilla reproducible

Cada intento de evaluación tendrá una semilla que determina la selección de familias, variantes, documentos sintéticos y orden. El resultado deberá parecer aleatorio al participante, pero ser completamente reproducible para auditoría y revisión posterior.

- Mismo número de casos por nivel.
- Distribución equivalente de competencias objetivo.
- Carga de decisiones y severidades comparable.
- Variedad suficiente para impedir que memorizar un expediente garantice una respuesta.
- Congelación del caso y su versión desde el inicio del intento.

## 7. Progresión de aprendizaje y dificultad

La dificultad crecerá con el dominio profesional. Lo complejo será el criterio jurídico y procedimental, no el manejo del juego. El nivel se fija antes de cada evaluación y no cambia dinámicamente durante un intento certificable.

| Nivel | Nombre | Ámbito | Foco |
|---|---|---|---|
| 1 | Unidad de Transparencia · Fundamentos | Mesa 1 | Solicitudes claras, competencia, turnado, búsqueda, plazos, modalidad y respuesta. |
| 2 | Unidad de Transparencia · Aplicación profesional | Mesa 1 | Varias áreas, competencia parcial, información publicada, búsquedas insuficientes y decisiones contextuales. |
| 3 | Versión Pública y Testado | Mesa 2 | Plumón de testado, datos públicos/protegidos, omisiones, testado indebido y contexto. |
| 4 | Análisis y Comité | Mesa 2 | Confidencialidad, reserva, inexistencia, fundamentación, motivación, prueba de daño y decisiones de Comité. |
| 5 | Integración profesional | Mesas 1–2 | Expedientes longitudinales; conexión entre gestión, búsqueda, documentación, testado, clasificación y respuesta. |
| Final | Autoridad Garante | Mesa 3 | Revisar el expediente completo, analizar agravios, evidencias, legalidad de actuaciones, resolver y valorar cumplimiento. |

> **Progresión narrativa:** Aprender a actuar → aprender a proteger y clasificar → aprender a justificar → integrar el procedimiento → revisar y resolver.

### 7.1 Autoridad Garante como nivel culminante

El participante no podrá comenzar por Autoridad Garante. Este nivel se desbloquea sólo después de acreditar las etapas previas, porque para revisar correctamente una búsqueda debe saber gestionarla; para revisar un testado debe saber testar; y para revisar una resolución de Comité debe comprender cómo se fundamenta y motiva.

Al llegar al nivel final podrá introducirse un segundo escenario visual compacto para representar el cambio de rol y perspectiva. La dificultad adicional será sustantiva, no de controles.

## 8. Competencias y medición

| Código | Competencia |
|---|---|
| C1 | Comprensión de la solicitud |
| C2 | Competencia y orientación |
| C3 | Búsqueda y exhaustividad |
| C4 | Máxima publicidad |
| C5 | Protección de datos personales |
| C6 | Clasificación contextual |
| C7 | Versión pública |
| C8 | Fundamentación y motivación |
| C9 | Reserva y prueba de daño |
| C10 | Razonamiento de Comité |
| C11 | Análisis del recurso |
| C12 | Resolución y cumplimiento |

Las evaluaciones deberán calificarse por competencias, no sólo por número de respuestas. Un mismo error causal puede afectar varias competencias, pero el motor evitará penalizaciones globales duplicadas por la misma causa.

La dificultad de un nivel se incrementa aumentando la interacción entre variables y reglas, no simplemente añadiendo más preguntas o más tiempo de juego.

## 9. Acreditación y desbloqueo

> **Regla de aprobación:** Para acreditar un nivel se requiere una calificación global mínima de **85/100** y un mínimo de **75/100** en cada competencia crítica aplicable. Determinados errores `CRITICAL` pueden bloquear la acreditación aunque el promedio global alcance 85.

- Los niveles se desbloquean progresivamente; el nivel de Autoridad Garante requiere haber acreditado los anteriores.
- Si un participante no acredita, el intento permanece cerrado y conserva su retroalimentación.
- Después puede practicar y presentar una nueva evaluación con casos diferentes, pero de dificultad equivalente.
- El intento anterior no se modifica ni se sustituye: permanece como antecedente histórico.
- No se premiará velocidad salvo que en el futuro exista una razón pedagógica explícita y validada.

## 10. Retroalimentación y mejora del criterio

La retroalimentación es parte esencial del producto. Al finalizar una evaluación deberá explicar el desempeño sin permitir correcciones del intento cerrado.

| Componente | Contenido |
|---|---|
| Resultado global | Puntaje y acreditación/no acreditación. |
| Perfil de competencias | Desempeño por C1–C12 aplicables. |
| Hallazgos | Errores MINOR, SIGNIFICANT o CRITICAL y su impacto. |
| Explicación | Qué decisión era esperable y por qué. |
| Trazabilidad | Regla, criterio interpretativo cuando aplique, referencia legal y fuente. |
| Consecuencia | Qué efecto institucional habría tenido la actuación. |
| Refuerzo | Recomendación de práctica orientada a la competencia débil. |

En Práctica, el sistema sí podrá proponer casos adicionales de la misma competencia y permitir corregir. La adaptación pedagógica pertenece al modo de práctica, no a la evaluación certificable.

## 11. Límites técnicos y arquitectura de experiencia

La capa visual no deberá contener lógica jurídica. El entorno 2.5D/3D traduce selecciones y transiciones a decisiones estructuradas; la evaluación continúa en el motor determinista de TypeScript y en los contratos de dominio ya existentes.

| Capa | Responsabilidad |
|---|---|
| Diorama 2.5D/3D | Contexto, avatar, cámara, objetos y transiciones dirigidas. |
| React / UI 2D | Lectura de solicitudes, documentos, decisiones, testado y formularios de precisión. |
| Motor de dominio | Estados, decisiones, reglas, evaluación, scoring, competencias y trazabilidad. |
| Knowledge Bundle | Fuentes, referencias legales, criterios, reglas y versiones aprobadas. |
| Case Bank | Familias, variantes, semillas y snapshots reproducibles. |

### 11.1 Decisiones técnicas que este diseño bloquea

- No implementar locomoción libre, navmesh, física compleja o cámara de videojuego tradicional.
- No desarrollar un editor de avatar avanzado en v1.
- No depender del render 3D para leer texto o realizar testado de precisión.
- No hacer que el 3D determine resultados jurídicos.
- Mantener una vía 2D accesible/fallback para equipos con limitaciones gráficas o necesidades de accesibilidad.

## 12. Alcance recomendado de v1

Para controlar tiempos y riesgo, la primera versión debe priorizar la experiencia completa de Mesa 1 y preparar los contratos que permitirán escalar a los siguientes niveles sin rehacer el núcleo.

- Diorama compacto de Mesa 1 con 5–6 puntos funcionales.
- Avatar genérico personalizable básico y animaciones mínimas reutilizables.
- Transiciones dirigidas entre puntos de interacción.
- Casos de Nivel 1 y Nivel 2 suficientes para probar aleatoriedad controlada y scoring por competencias.
- Separación completa entre Práctica y Evaluación.
- Retroalimentación de evaluación en modo `REVIEW_ONLY`.
- Mecánica y contratos preparados para Nivel 3 de Versión Pública y Testado.
- Sin construir todavía el escenario final de Autoridad Garante.

### 12.1 Estado y límites de la implementación Mesa 1

La implementación inicial incluye los seis puntos de interacción de la oficina, tareas 2D para comprensión, turnado, búsqueda y salida, y una progresión representada por bloques. Las nueve variantes sintéticas actuales son exclusivamente de Práctica: el Knowledge Bundle disponible no contiene reglas Mesa 1 verificadas ni aprobadas para una evaluación certificable. Por ello, la interfaz mantiene Evaluación deshabilitada y muestra “Sin calificación” cuando un caso no tiene reglas evaluables; estos casos no se presentan como acreditación ni como resultado jurídico.

La Práctica selecciona casos del roster con una semilla reproducible y avanza a otro caso disponible al reintentar. La preparación de salida requiere registrar antes la recepción, el turnado y la revisión de búsqueda. Las rutas internas esperadas no se incluyen en los datos del intento ni en el snapshot expuesto al aprendiz. Los clics en objetos 3D y en controles accesibles comparten la misma transición dirigida, y la creación del Knowledge Bundle pasa por el adaptador de Foundation.

Se difieren explícitamente:

- Mecánicas de Versión Pública/Testado, Comité, Integración longitudinal y gameplay de Autoridad Garante; sus bloques de progresión permanecen bloqueados.
- Backend, autenticación y sincronización de cohortes.
- Personalización avanzada del avatar y animaciones/activos adicionales.
- Escudos o marcas institucionales importados hasta contar con archivos originales verificados.

## 13. Criterios de éxito del diseño

| Dimensión | Criterio |
|---|---|
| Aprendizaje | El participante demuestra decisiones profesionales, no habilidad para controlar un avatar. |
| Claridad | Una persona nueva en el área entiende rápidamente qué puede hacer y por qué. |
| Juego | La experiencia se percibe como un entorno interactivo y no como una aplicación administrativa genérica. |
| Rigor | Toda decisión evaluable puede trazarse a reglas y fuentes normativas versionadas. |
| Equidad | Los casos pueden variar sin crear diferencias injustificadas de dificultad. |
| Auditabilidad | Cada evaluación puede reconstruirse con su seed, snapshot, Knowledge Bundle y decisiones. |
| Sostenibilidad | El 3D se mantiene deliberadamente pequeño para que el valor del proyecto permanezca en el contenido y el criterio. |

> **Gate de planificación:** No añadir nuevas mecánicas 3D durante la implementación salvo que resuelvan una necesidad didáctica concreta. Cualquier incremento de complejidad visual deberá justificarse por aprendizaje, accesibilidad o claridad del procedimiento.

## 14. Decisiones consolidadas

- Defensor Garante es una evaluación posterior a capacitación y una herramienta de práctica posterior.
- La actividad profesional constituye la mecánica principal del juego.
- Estética 3D estilizada, elegante, coherente y con colores institucionales.
- Avatar genérico personalizable hombre/mujer con vestimenta profesional neutra y contemporánea.
- Oficina compacta, densa en interacciones y sin espacios de exploración innecesarios.
- Movimiento del avatar mediante animaciones automáticas; sin control manual de locomoción.
- Transiciones dirigidas entre diorama y tareas 2D/2.5D de precisión.
- Objetos interactivos con señalización sutil y contextual.
- Práctica permite corregir; Evaluación nunca permite corregir después del envío.
- Casos aleatorios mediante familias + variantes controladas + seed reproducible.
- Mismo número de casos y distribución equivalente de competencias por evaluación de un mismo nivel.
- Progresión por niveles; Autoridad Garante es el nivel final y requiere haber acreditado los anteriores.
- Aprobación: 85/100 global, mínimo 75/100 en competencias críticas y bloqueo posible por error `CRITICAL`.
- La dificultad crece por complejidad del criterio, no por complejidad de controles.

## 15. Siguiente paso

Este diseño se implementa mediante el plan `docs/superpowers/plans/2026-10-28-defensor-garante-mesa-1.md`, trabajando en el worktree/branch `feat/mesa-1`, con TDD para dominio y contratos y una revisión independiente final antes de integración.
