# DEFENSOR GARANTE  
## Especificación funcional y arquitectónica v1

**Estado:** Diseño previo a implementación  
**Proyecto:** Desarrollo personal  
**Ruta futura de trabajo:** `C:\Desarrollo\Defensor`  
**Alcance de esta versión:** tres mesas  
**Principio rector:** aprender y evaluarse mediante la realización simulada del procedimiento, no mediante un cuestionario superpuesto.

---

# 1. VISIÓN DEL PRODUCTO

Defensor Garante será una plataforma de simulación profesional para capacitación y evaluación en:

- transparencia;
- acceso a la información pública;
- clasificación;
- versiones públicas;
- protección de datos personales en el contexto de transparencia;
- funcionamiento del Comité de Transparencia;
- recursos de revisión;
- actuación de las Autoridades Garantes.

La persona usuaria no será presentada principalmente como estudiante.

Será colocada sucesivamente en funciones profesionales.

El aprendizaje se producirá al:

1. recibir expedientes;
2. analizar hechos;
3. identificar competencias;
4. tomar decisiones;
5. trabajar sobre documentos;
6. fundamentar;
7. observar consecuencias;
8. recibir retroalimentación;
9. revisar el fundamento jurídico de sus decisiones.

La actividad profesional simulada será el juego.

---

# 2. OBJETIVO PEDAGÓGICO

El objetivo no es medir memoria de artículos.

Se busca desarrollar capacidad para:

- reconocer problemas jurídicos;
- identificar la información relevante;
- distinguir información pública, confidencial y reservada;
- aplicar criterios de máxima publicidad;
- proteger datos personales sin restringir información indebidamente;
- realizar búsquedas razonables;
- distinguir incompetencia, inexistencia y resultado cero;
- construir versiones públicas;
- fundamentar y motivar determinaciones;
- valorar agravios;
- resolver casos;
- reconocer errores procedimentales;
- comprender el ciclo completo de una solicitud de acceso.

El conocimiento normativo deberá poder consultarse después de una decisión, pero la interfaz no revelará anticipadamente la respuesta.

---

# 3. PRINCIPIO CENTRAL DE DISEÑO

Defensor Garante seguirá esta regla:

> **La mecánica debe representar la función profesional que se pretende enseñar.**

Por tanto:

- testar información será una acción sobre el documento;
- turnar una solicitud será una decisión sobre áreas reales;
- determinar incompetencia será una decisión procedimental;
- comprobar una búsqueda será una investigación;
- resolver un recurso implicará estudiar expediente, agravios y pruebas;
- valorar una clasificación implicará analizar contexto y fundamento.

No utilizar preguntas de opción múltiple como mecánica principal cuando sea posible representar la decisión mediante la propia actividad.

Las preguntas cerradas sólo se usarán cuando la naturaleza de la competencia lo justifique.

---

# 4. ALCANCE DE LA V1

La primera versión tendrá únicamente tres mesas:

## Mesa 1 — Unidad de Transparencia
**Gestiona la solicitud.**

## Mesa 2 — Análisis y Comité
**Construye la respuesta correcta.**

## Mesa 3 — Autoridad Garante
**Revisa y resuelve.**

Estas tres mesas representan un único ciclo:

**Solicitud → gestión → búsqueda → análisis → respuesta → inconformidad → recurso → resolución → cumplimiento.**

No habrá por ahora módulos independientes de:

- obligaciones de transparencia;
- verificación;
- denuncia;
- derechos ARCO;
- recurso de revisión en datos personales;
- verificación en protección de datos;
- gobierno abierto;
- capacitación institucional.

La arquitectura deberá permitir incorporarlos posteriormente sin rehacer el núcleo.

---

# 5. RECORRIDO GENERAL

La experiencia comienza con una persona que presenta una solicitud.

El expediente avanza conceptualmente así:

**Persona solicitante**

→ Unidad de Transparencia

→ áreas competentes

→ análisis documental

→ eventual Comité de Transparencia

→ integración de respuesta

→ notificación

→ eventual recurso de revisión

→ Autoridad Garante

→ resolución

→ cumplimiento

→ cierre.

Un mismo expediente podrá recorrer las tres mesas en Modo Práctica.

En Modo Evaluación podrán utilizarse expedientes independientes para evitar que un error temprano determine artificialmente el resto de la calificación.

---

# 6. MESA 1 — UNIDAD DE TRANSPARENCIA

## 6.1 Rol

La persona jugadora actúa como personal encargado de gestionar solicitudes de acceso.

La Unidad de Transparencia recibe y tramita solicitudes, auxilia a las personas, realiza trámites internos, notifica, registra y coordina el flujo hacia las áreas. La ley también le obliga a turnar la solicitud a todas las áreas competentes que posean o deban poseer la información. 

## 6.2 Mecánica principal

La mesa se representa como una bandeja de expedientes entrantes.

Cada solicitud requiere decisiones sucesivas.

### Recepción

El jugador identifica:

- qué pide la persona;
- modalidad solicitada;
- posibles requerimientos de accesibilidad;
- medio de notificación;
- si la solicitud debe registrarse en la plataforma.

### Claridad

Debe decidir si existen elementos suficientes para tramitar.

Cuando la solicitud sea insuficiente, incompleta o errónea podrá determinarse un requerimiento de información adicional conforme a las reglas aplicables.

El sistema evaluará también el error inverso:

**pedir aclaraciones innecesarias cuando la solicitud era comprensible.**

### Competencia

El jugador determina si:

- la UG es competente;
- existe competencia parcial;
- existe notoria incompetencia.

Cuando exista incompetencia, deberá distinguir entre:

- simplemente rechazar;
- orientar adecuadamente;
- responder la parte que sí corresponda.

### Información ya pública

El jugador debe identificar cuándo la información solicitada ya está publicada.

No bastará seleccionar:

> “Está en Internet.”

Deberá construir una orientación suficiente:

- fuente;
- lugar;
- ruta;
- mecanismo de consulta.

La ley prevé que, cuando la información ya está disponible al público, se informe la fuente, lugar y forma de consulta.

### Turnado

La persona jugadora visualizará un mapa institucional simplificado.

Ejemplos:

- Rectoría;
- Secretaría General;
- Tesorería;
- Recursos Humanos;
- Adquisiciones;
- Campus;
- Divisiones;
- departamentos;
- unidades administrativas.

Debe seleccionar las áreas que razonablemente:

- tienen;
- generan;
- custodian;
- o deberían poseer

la información.

No se evaluará únicamente si encontró “el área correcta”, sino si realizó una ruta razonable de búsqueda.

### Respuestas de las áreas

Las áreas devolverán respuestas simuladas como:

- información localizada;
- búsqueda sin resultados;
- incompetencia;
- información publicada;
- propuesta de clasificación;
- inexistencia;
- respuesta parcial.

El jugador debe identificar si puede integrar la respuesta directamente o si el asunto debe avanzar a la Mesa 2.

---

# 7. COMPETENCIAS DE LA MESA 1

Se medirán, entre otras:

**Comprensión de la solicitud**

Capacidad de identificar correctamente qué información se requiere.

**Competencia institucional**

Distinguir entre competencia, incompetencia y competencia parcial.

**Búsqueda razonable**

Seleccionar áreas que deben poseer información.

**Exhaustividad**

Evitar búsquedas artificialmente limitadas.

**Orientación**

Guiar adecuadamente cuando la información ya está disponible.

**Gestión procedimental**

Realizar correctamente los pasos necesarios para tramitar la solicitud.

**Máxima publicidad**

Evitar utilizar mecanismos procedimentales como barreras innecesarias.

---

# 8. MESA 2 — ANÁLISIS Y COMITÉ

## 8.1 Rol

La persona jugadora deja de actuar únicamente como gestor de la solicitud y entra a la etapa sustantiva.

Podrá asumir dos perspectivas coordinadas:

- área poseedora/generadora de la información;
- Comité de Transparencia.

No serán necesariamente dos juegos distintos.

Serán fases de una misma mesa.

---

# 9. ETAPA DE ANÁLISIS DOCUMENTAL

El expediente mostrará documentos sintéticos:

- contratos;
- recibos;
- títulos;
- comprobantes;
- facturas;
- actas;
- expedientes administrativos;
- formularios;
- bases de datos;
- informes;
- anexos;
- oficios;
- resoluciones.

La persona debe identificar el tratamiento correspondiente de la información.

Los resultados posibles no se limitarán a:

`testar / no testar`.

El motor deberá poder representar:

- PUBLIC;
- CONFIDENTIAL;
- RESERVED;
- CONTEXT_DEPENDENT;
- PARTIAL_REDACTION;
- PENDING_NORMATIVE_REVIEW.

La clasificación dependerá del contexto, no exclusivamente del tipo de dato.

---

# 10. MECÁNICA DEL PLUMÓN

Cuando exista un documento que requiera versión pública se habilitará:

**PLUMÓN DE TESTADO**

La persona seleccionará libremente sobre el documento.

La interfaz no indicará qué regiones son evaluables.

No existirán:

- bordes previos;
- cambios de cursor por campo;
- hover revelador;
- brillo;
- zonas visibles.

Toda la hoja deberá comportarse visualmente de la misma manera.

Después de una selección, el sistema determinará internamente qué regiones semánticas fueron cubiertas.

El jugador verá el testado aplicado, no la respuesta jurídica.

---

# 11. ETIQUETAS DEL TESTADO

Las supresiones deberán identificar el tipo de información.

Ejemplos:

`[CURP]`

`[RFC]`

`[DOMICILIO PARTICULAR]`

`[NÚMERO DE CUENTA]`

`[DATO DE SALUD]`

`[FIRMA]`

`[FOTOGRAFÍA]`

`[DATO PATRIMONIAL]`

No se utilizará normalmente:

`[INFORMACIÓN CLASIFICADA]`

como etiqueta genérica.

Los lineamientos exigen identificar el tipo de información confidencial suprimida y que el mecanismo empleado impida recuperar la información eliminada.

---

# 12. EVALUACIÓN DE TESTADO

La evaluación distinguirá:

## Correcto
Se protegió únicamente la información que correspondía.

## Testado indebido
Se ocultó información que debía permanecer pública.

## Omisión de testado
Se dejó visible información que debía protegerse.

Esto permitirá medir separadamente:

- máxima publicidad;
- protección de datos.

No se utilizará la expresión “sobre-testado”.

---

# 13. DECISIONES CONTEXTUALES

El motor no utilizará reglas universales simples como:

`firma = confidencial`

o:

`fotografía = confidencial`.

Cada decisión podrá depender de:

- tipo de dato;
- rol de la persona;
- tipo documental;
- ejercicio de función pública;
- utilización de recursos públicos;
- obligación de transparencia;
- finalidad;
- temporalidad;
- estado del procedimiento;
- protección reforzada;
- criterios interpretativos aplicables.

Ejemplo:

**Firma de servidor público en ejercicio de sus funciones**

puede tener resultado diferente de:

**Firma de una persona particular en documento privado.**

---

# 14. RESERVA

La Mesa 2 incluirá progresivamente casos donde no sólo exista confidencialidad.

Cuando se proponga reserva, el usuario deberá identificar:

- causal;
- riesgo;
- relación entre divulgación y afectación;
- interés protegido;
- necesidad;
- proporcionalidad;
- temporalidad.

Cuando corresponda, deberá construir los elementos de una prueba de daño.

No bastará con seleccionar el nombre de una causal.

---

# 15. INEXISTENCIA

La inexistencia será una mecánica propia dentro de Mesa 2.

Cuando un área afirme:

> “No se encontró información”

la persona deberá revisar:

- atribuciones del área;
- lugares donde se buscó;
- documentos relacionados;
- evidencia de búsqueda;
- obligación de documentar;
- posibles áreas adicionales.

El Comité puede adoptar medidas para localizar la información y, cuando confirme inexistencia, debe permitir certeza de que existió una búsqueda exhaustiva.

Debe enseñarse expresamente que:

**resultado cero ≠ inexistencia.**

La propia ley establece esta distinción para datos estadísticos o numéricos.

---

# 16. EXPRESIÓN DOCUMENTAL

El simulador deberá enseñar que el derecho de acceso generalmente recae sobre documentos existentes o que deban documentarse.

No se obligará artificialmente a crear análisis, explicaciones o documentos nuevos cuando la obligación sea entregar expresión documental existente.

---

# 17. FASE DE COMITÉ

Cuando una determinación requiera intervención del Comité, el expediente pasará a una sala de deliberación.

La persona jugadora recibirá:

- solicitud;
- documentos;
- propuesta del área;
- fundamento;
- criterios aplicables;
- contexto.

Debe analizar si procede:

**Confirmar**

**Modificar**

**Revocar**

la determinación.

La ley atribuye expresamente al Comité facultades para confirmar, modificar o revocar clasificación, inexistencia, incompetencia y ampliaciones.

---

# 18. COMITÉ COMO MECÁNICA DE RAZONAMIENTO

No será un quiz de cuatro opciones.

Se podrá pedir a la persona:

- identificar el problema;
- seleccionar los fundamentos relevantes;
- descartar fundamentos incorrectos;
- elegir criterios interpretativos aplicables;
- decidir;
- motivar brevemente.

En Modo Práctica se mostrará posteriormente la ruta jurídica completa.

En Evaluación se almacenará únicamente la decisión presentada.

---

# 19. MESA 3 — AUTORIDAD GARANTE

## 19.1 Rol

La persona deja de defender la respuesta del sujeto obligado.

Ahora debe analizarla desde la perspectiva de una autoridad revisora imparcial.

Recibirá:

- solicitud original;
- respuesta;
- documentos;
- resolución del Comité;
- recurso;
- agravios;
- pruebas;
- alegatos;
- actuaciones.

---

# 20. ADMISIÓN Y TRÁMITE

La primera fase será procesal.

El jugador deberá determinar:

- admisión;
- prevención;
- desechamiento;
- existencia de tercero interesado;
- necesidad de requerimientos;
- integración del expediente.

La ley prevé que el recurso pueda interponerse ante la Autoridad Garante o ante la UT y enumera sus causas de procedencia.

---

# 21. ANÁLISIS DE AGRAVIOS

La persona deberá identificar qué se está reclamando.

Ejemplos:

- clasificación;
- inexistencia;
- incompetencia;
- información incompleta;
- información distinta;
- falta de respuesta;
- formato incorrecto;
- costos;
- falta de fundamentación;
- negativa de consulta directa.

El sistema no deberá indicar automáticamente cuál es el agravio correcto.

El usuario tendrá que reconstruirlo a partir del expediente.

---

# 22. PRUEBAS Y ALEGATOS

Los casos avanzados podrán incluir:

- respuesta del área;
- manifestaciones del sujeto obligado;
- escrito de la persona recurrente;
- pruebas;
- documentos complementarios;
- tercero interesado.

La persona deberá decidir qué elementos son relevantes para resolver.

---

# 23. RESOLUCIÓN

El usuario construirá progresivamente una resolución simplificada.

Debe poder determinar:

- cuáles agravios son fundados;
- cuáles son infundados;
- cuáles son parcialmente fundados;
- efectos;
- fundamento;
- sentido.

Los sentidos disponibles incluirán:

- desechar;
- sobreseer;
- confirmar;
- modificar;
- revocar.

Las resoluciones de las Autoridades Garantes pueden confirmar, modificar o revocar la respuesta y deben contener análisis, fundamentos y puntos resolutivos. 

---

# 24. CRITERIOS INTERPRETATIVOS

La Mesa 3 será el lugar donde el banco de criterios históricos y actuales tenga mayor visibilidad.

El motor deberá manejar:

- criterio actual;
- criterio histórico todavía compatible;
- criterio pendiente de revisión;
- criterio sustituido;
- criterio incompatible.

Un criterio anterior no se descartará por su antigüedad.

Se analizará si:

1. existe uno posterior que lo sustituya;
2. existe uno posterior incompatible;
3. su proposición sigue siendo compatible con la legislación vigente;
4. existe fundamento jurídico actual que permita sostenerla.

La Ley estatal permite considerar criterios orientadores emitidos por la autoridad garante federal.

---

# 25. CUMPLIMIENTO

La resolución no cerrará inmediatamente el expediente.

Cuando corresponda se habilitará una fase de cumplimiento.

La persona deberá revisar:

- qué ordenó la resolución;
- qué entregó posteriormente el sujeto obligado;
- si se cumplió;
- si el cumplimiento es parcial;
- si persiste un defecto.

La ley obliga al sujeto obligado, por conducto de la UT, a cumplir las resoluciones y permite a la Autoridad verificar la calidad del cumplimiento.

El expediente podrá terminar como:

`COMPLIED`

`PARTIAL_COMPLIANCE`

`NON_COMPLIANCE`

`CLOSED`

---

# 26. MODOS DE USO

## Práctica

Objetivo:

aprender.

Características:

- pistas opcionales;
- retroalimentación después de decisiones;
- repetición;
- explicación;
- consulta de fundamento;
- posibilidad de explorar consecuencias;
- casos longitudinales entre las tres mesas.

## Evaluación

Objetivo:

medir competencia.

Características:

- sin pistas;
- sin retroalimentación inmediata;
- respuestas bloqueadas al presentar;
- casos seleccionados desde un banco;
- orden variable;
- resultados únicamente al finalizar;
- revisión final read-only.

---

# 27. INMUTABILIDAD

Una decisión presentada durante Evaluación será inmutable.

Conceptualmente:

`DRAFT`

→ `SUBMITTED`

→ `LOCKED`

→ `REVIEW_ONLY`

Nunca:

`SUBMITTED → DRAFT`

La interfaz, estado interno y persistencia deberán respetar esta regla.

---

# 28. PERFIL DE COMPETENCIAS

La evaluación no se reducirá a una única calificación.

Se construirá un perfil como:

- Máxima Publicidad;
- Protección de Datos;
- Comprensión de Solicitudes;
- Competencia Institucional;
- Búsqueda y Exhaustividad;
- Clasificación Contextual;
- Versión Pública;
- Fundamentación y Motivación;
- Prueba de Daño;
- Razonamiento del Comité;
- Análisis de Agravios;
- Resolución;
- Cumplimiento.

El resultado global podrá existir, pero deberá acompañarse del perfil.

---

# 29. CASOS TRANSVERSALES

El CaseBank deberá permitir reutilizar un mismo expediente en distintas mesas.

Ejemplo:

**Contrato de mantenimiento 2027**

Mesa 1:

¿A qué áreas turnar?

Mesa 2:

¿Qué información debe permanecer pública?

Mesa 2:

¿Debe intervenir Comité?

Mesa 3:

¿Fue correcta la respuesta?

Mesa 3:

¿Qué debe ordenarse?

Esto permitirá que una misma historia tenga continuidad y evitará tratar cada competencia como conocimiento aislado.

---

# 30. CASEBANK

Cada caso será una entidad versionada.

Deberá contener conceptualmente:

- identificador;
- versión;
- familia;
- dificultad;
- narrativa;
- documentos;
- actores ficticios;
- hechos;
- decisiones esperadas;
- reglas aplicables;
- criterios interpretativos;
- competencias evaluadas;
- elegibilidad para práctica;
- elegibilidad para evaluación.

Todos los datos serán sintéticos.

---

# 31. KNOWLEDGE CORE

Todo el producto compartirá un único núcleo de conocimiento.

Estructura conceptual:

**Sources**

Fuentes normativas.

**Legal References**

Artículos, fracciones y disposiciones concretas.

**Interpretive Criteria**

Criterios INAI, IACIP y otros compatibles.

**Rules**

Reglas operativas derivadas de fuentes y criterios.

**Competencies**

Capacidades que se pretende formar.

**Knowledge Bundles**

Versiones cerradas del conjunto aplicable.

---

# 32. TRAZABILIDAD

Toda respuesta evaluable deberá poder explicarse mediante:

**Decisión**

→ regla

→ criterio, cuando exista

→ referencia jurídica

→ fuente.

Ninguna calificación debería depender únicamente de una respuesta programada sin fundamento rastreable.

---

# 33. ESTADOS NORMATIVOS

Las reglas y criterios podrán tener estados como:

`APPROVED_FOR_EVALUATION`

`PRACTICE_ONLY`

`PENDING_CANONICAL_VERIFICATION`

`LEGACY_CRITERION_STILL_APPLICABLE`

`LEGACY_CRITERION_REQUIRES_REVIEW`

`SUPERSEDED`

`CONFLICT`

Una regla no aprobada no podrá determinar una calificación formal.

---

# 34. MOTOR DE EVALUACIÓN

El motor será determinista.

No se utilizará IA generativa para decidir si una respuesta es correcta.

La misma combinación:

- caso;
- versión;
- Knowledge Bundle;
- decisiones;

debe producir siempre el mismo resultado.

La IA podrá ayudar durante el desarrollo del producto, nunca será el árbitro jurídico de una partida.

---

# 35. PROGRESIÓN

No se utilizará una lógica de videojuego infantil.

No habrá inicialmente:

- monedas;
- vidas;
- armas;
- loot;
- tienda;
- combos;
- ranking público.

La progresión se mostrará mediante:

- expedientes completados;
- estaciones dominadas;
- competencias;
- dificultad;
- rutas formativas;
- casos avanzados.

---

# 36. EXPERIENCIA VISUAL

El mundo será una oficina institucional contemporánea estilizada.

La navegación entre mesas podrá usar elementos 2.5D/3D:

- escritorio;
- bandejas;
- carpetas;
- libreros;
- archivadores;
- sala de Comité;
- espacio de Autoridad Garante;
- personajes NPC sintéticos;
- transiciones de cámara.

La interfaz documental será predominantemente 2D.

Regla:

> **3D para el entorno; 2D para leer y trabajar.**

---

# 37. IDENTIDAD VISUAL

Para el contexto UG se utilizará la paleta institucional:

- azul `#0A263D`;
- amarillo `#FFD300`;
- oro/café `#8C6E39`.

No se modificará ningún escudo institucional.

La experiencia debe parecer profesional y contemporánea, no una presentación administrativa tradicional ni una aplicación infantil.

---

# 38. NPC

Los NPC servirán para dar identidad a los expedientes.

Todos serán ficticios.

Podrán representar:

- solicitante;
- servidor público;
- proveedor;
- estudiante;
- beneficiario;
- integrante de Comité;
- tercero interesado.

Estilo:

semi-realista estilizado, coherente con videojuego profesional.

No se utilizarán personas reales.

---

# 39. DIFICULTAD

La dificultad no consistirá únicamente en añadir campos.

Se incrementará mediante:

- ambigüedad razonable;
- documentos múltiples;
- competencia parcial;
- reglas contextuales;
- criterios interpretativos;
- existencia de terceros;
- mezcla público/confidencial;
- posible reserva;
- búsquedas incompletas;
- agravios múltiples;
- errores procedimentales.

---

# 40. ARQUITECTURA FUNCIONAL

El sistema deberá separar claramente:

**Presentación**

Entorno, documentos, animaciones.

**Game State**

Estado actual de una sesión.

**Case Engine**

Carga y variación de casos.

**Evaluation Engine**

Calificación.

**Knowledge Core**

Normativa y criterios.

**Progress**

Competencias y avance.

**Persistence**

Estado guardado.

Esto permitirá modificar la apariencia sin modificar reglas jurídicas.

---

# 41. ARQUITECTURA TÉCNICA INICIAL

La primera fase será una aplicación web ligera.

Stack previsto:

- React;
- TypeScript;
- Vite;
- HTML/SVG para documentos;
- React Three Fiber / Three.js únicamente donde aporte valor;
- IndexedDB/localStorage para persistencia inicial;
- Vitest para pruebas unitarias;
- Playwright para flujos integrales.

No habrá inicialmente:

- Docker;
- Django;
- PostgreSQL;
- Redis;
- Celery.

La aplicación deberá poder ejecutarse localmente con Node y publicarse como sitio web.

---

# 42. BACKEND FUTURO

Se incorporará únicamente cuando existan necesidades como:

- múltiples usuarios;
- sincronización entre dispositivos;
- cohortes;
- resultados centralizados;
- panel administrativo;
- analítica institucional;
- verificación de constancias;
- autenticación.

El frontend no deberá depender estructuralmente de que dicho backend exista.

---

# 43. DESPLIEGUE INICIAL

Durante desarrollo:

**repositorio Git**

→ build

→ preview web privado.

No será necesario mantener servicios locales pesados.

Docker se reservará para una posible fase futura de despliegue o empaquetado.

---

# 44. PRIVACIDAD DEL PRODUCTO

Todos los casos utilizarán datos ficticios.

No será necesario cargar expedientes reales para aprender.

La aplicación deberá aplicar el principio que enseña:

- minimización;
- necesidad;
- protección por diseño.

No se almacenará información individual innecesaria.

---

# 45. MÉTRICAS

La plataforma podrá registrar en el futuro:

- sesión;
- caso;
- decisiones;
- resultado;
- competencias;
- bundle;
- versión;
- duración.

La velocidad no afectará inicialmente la calificación.

No se pretende medir productividad laboral.

---

# 46. CONSTANCIA

Una fase posterior podrá emitir constancia de participación/conclusión.

No se presentará como certificación profesional.

Podrá incluir:

- persona participante;
- ruta;
- fecha;
- resultado;
- nivel de dominio.

---

# 47. NO OBJETIVOS DE V1

La v1 no busca:

- sustituir sistemas institucionales;
- tramitar solicitudes reales;
- emitir resoluciones reales;
- almacenar expedientes reales;
- funcionar como asesor jurídico automático;
- utilizar IA para decidir casos;
- integrarse todavía con PNT;
- integrarse todavía con Entra ID;
- integrarse todavía con infraestructura DSTI;
- cubrir todas las atribuciones de la Autoridad Garante.

Es una plataforma de capacitación y evaluación.

---

# 48. CRITERIOS DE ÉXITO DE LA V1

La primera versión se considerará conceptualmente exitosa si una persona puede:

1. recibir una solicitud;
2. interpretar lo solicitado;
3. decidir competencia y turnado;
4. valorar la respuesta de las áreas;
5. analizar documentos;
6. construir correctamente una versión pública;
7. distinguir clasificación, inexistencia y publicidad;
8. participar en una decisión de Comité;
9. recibir un recurso de revisión;
10. identificar agravios;
11. valorar actuaciones;
12. construir el sentido de una resolución;
13. verificar cumplimiento;
14. recibir una explicación jurídicamente trazable de sus decisiones.

---

# 49. PRINCIPIO DE CALIDAD

La interfaz nunca deberá convertirse en una fuente indirecta de respuestas.

Si una decisión es evaluada, la UI no deberá revelar previamente:

- qué campo importa;
- qué opción es correcta;
- qué área debe seleccionarse;
- qué fundamento debe usarse.

La dificultad debe residir en comprender el expediente.

---

# 50. PRINCIPIO DE MANTENIBILIDAD

Las siguientes cosas deberán poder cambiar independientemente:

- legislación;
- criterios;
- reglas;
- casos;
- documentos;
- interfaz;
- ambientación;
- evaluación;
- backend.

Una reforma normativa no debe obligar a reconstruir el videojuego.

Una renovación visual no debe alterar las respuestas jurídicas.

---

# 51. IDENTIDAD FINAL

Defensor Garante no será:

**un examen disfrazado de videojuego.**

Será:

> **un simulador profesional basado en expedientes donde la persona aprende transparencia y protección de datos realizando, decidiendo, equivocándose, revisando y fundamentando.**

La primera versión contará la historia completa de un expediente a través de tres espacios:

### Mesa 1
**Gestiona.**

### Mesa 2
**Analiza y decide.**

### Mesa 3
**Revisa y resuelve.**

Ese ciclo constituye el núcleo de Defensor Garante v1.