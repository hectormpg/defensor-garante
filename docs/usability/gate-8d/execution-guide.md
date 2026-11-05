# Guía operativa — piloto supervisado P01

Versión congelada: **DG-G8D-1.0.0**. Usar el [guion](moderator-guide.md), las [tarjetas](participant-tasks.md), la [hoja](observation-sheet.md) y el [cuestionario](post-session-questionnaire.md). Esta guía prepara acciones futuras; no acredita que se haya iniciado el servidor ni realizado una sesión humana.

## 1. Preparación técnica por el supervisor

En PowerShell:

```powershell
Set-Location 'C:\Desarrollo\Defensor\.worktrees\feat-mesa-1'
git status --short
git rev-parse HEAD
git log -1 --format=%H -- docs/usability/gate-8d/
```

Confirmar producto de referencia `d66b6cb571d4bcb662aa02e49e03add785f0b064` o su commit documental descendiente sin cambios de producto. Si difiere el producto, detener preparación y pedir revisión humana; no usar reset, checkout ni limpieza para forzar la coincidencia. La carpeta original de arte sin seguimiento es material preexistente y se conserva.

Se requieren Node/npm y las dependencias ya disponibles en el worktree. Si faltan, resolver la preparación técnica antes de convocar la sesión; no instalar ni cambiar dependencias durante la prueba.

En una terminal dedicada:

```powershell
npm run dev -- --host 127.0.0.1 --port 4173 --strictPort
```

Abrir `http://127.0.0.1:4173/?mesa1Seed=20261029`. La semilla de desarrollo mantiene el mismo orden de opciones; no aporta respuestas. Mantener esa URL y puerto en toda la ronda. `--strictPort` impide reutilizar silenciosamente otro puerto: si está ocupado, no terminar procesos ajenos. El supervisor debe liberar su propia instancia previa o documentar otro puerto y usarlo de forma consistente. Una URL con otro puerto, host o perfil tiene almacenamiento distinto.

Comprobar carga y controles con un perfil de **ensayo técnico**, separado del humano. No completar una prueba automatizada como si fuera P01. Cerrar el ensayo sin transferir su progreso. No mostrar herramientas de desarrollo, respuestas esperadas ni scripts al participante.

## 2. Estado inicial y restablecimiento seguro

Crear desde el selector de perfiles de Chromium/Edge un perfil local de prueba nuevo, sin inicio de sesión, sincronización, extensiones ni cuentas personales. Reservar uno distinto para P01, P02 y P03; el nombre local puede ser DG-G8D-P01, etc. Registrar navegador, versión y viewport reales antes de la exposición.

Abrir la URL de prueba en el perfil reservado y comprobar que no ofrece recuperar intentos ni resultados anteriores. Si ya tiene progreso de ensayo, **restablecer el punto inicial creando otro perfil vacío** para esa plaza. Conservar el perfil anterior hasta que el supervisor confirme que no contiene evidencia que deba custodiarse. No borrar datos de perfiles habituales, usar `localStorage.clear()`, limpiar todo el navegador ni eliminar directorios del usuario.

Motivo: Mesa 1 conserva el intento activo en `defensor-garante:mesa1:active-attempt:v1` y resultados bajo `defensor-garante:session:` dentro de localStorage del origen. Recargar o volver al inicio no garantiza una prueba vacía. No editar esas claves durante la sesión: alteraría el comportamiento observado. La nueva identidad de perfil evita afectar cualquier otro dato y ofrece un comienzo reproducible.

Si se observa en teléfono real, el supervisor debe preparar antes un navegador/perfil aislado y un acceso local autorizado; `127.0.0.1` en el teléfono apunta al teléfono y no al PC. Esta guía no habilita exposición de red. Como alternativa preparada, usar emulación de viewport 390×844 en escritorio, configurada antes de la sesión y registrada como **emulación**, sin afirmar prueba de dispositivo móvil real. Mantener el dispositivo elegido durante el núcleo.

## 3. Apertura y consentimiento — 3 minutos

Asignar el ID reservado sólo cuando exista una persona real y haya consentimiento. P01–P03 son plazas hasta ese momento. Preparar copia de instrumentos y matriz, anotar versión/commit documental y HEAD real sin identidad personal. Confirmar responsable, custodia, acceso, eliminación, retirada y eventual grabación según el guion. La grabación es opcional. Si falta consentimiento, no iniciar tareas ni generar resultados.

## 4. T01–T05 — 19 minutos previstos

Entregar una tarjeta cada vez. No enseñar controles antes de T03. El moderador conserva los criterios de observación fuera de la vista del participante.

| Tarea | Presupuesto | Registro especial |
|---|---|---|
| T01 | 2 min | Expectativas espontáneas sobre modos; luego asignar Evaluación sin corregir aún la explicación. |
| T02 | 2 min | Cómo encuentra la estación de inicio y cómo interpreta bloqueos. |
| T03 | 4 min | Descubrimiento de herramientas sin ayuda; consulta documental; uso espontáneo de notas. |
| T04 | 4 min | Comprensión de cita/nota, retorno al origen y edición. Relación y retirada son sondeos opcionales dentro del presupuesto. |
| T05 | 7 min | Revisión y edición, cancelación y conservación de borrador, registro consciente y explicación de cómo continuar después de Recepción. |

Registrar inicios/finales, pausas, A0–A3 y sondeos N con palabras y momento. Separar `observed_actions`, `participant_quote` y `observer_interpretation`. Marcar diferencias entre descubrimiento espontáneo T03 y operación dirigida T04; ejecutar una anotación no demuestra que haya servido para decidir.

Preguntar sin señalar soluciones: «¿Qué estás intentando hacer?», «¿Qué esperas que ocurra?» y «¿Cómo continuarías?». Observar si consulta una nota antes de mantener o cambiar una selección; registrar acción y explicación propia, sin inferir uso por la mera existencia de la nota. Ante navegación difícil, registrar vista, dispositivo, foco/scroll/control, intento y efecto. No añadir efectos, pistas ni correcciones de producto durante la sesión.

Al minuto 23, cerrar tareas en un punto seguro para reservar cuestionario y cierre. Si no finaliza T05, registrar interrupción de agenda y último paso; no confirmar en su nombre. T06–T09 permanecen NOT_RUN, fuera de alcance del núcleo.

## 5. Cuestionario principal — 3 minutos

Aplicar sólo **Q01, Q02, Q03, Q04, Q05, Q10 y Q12**, usando su texto y escala congelados. No sugerir respuestas, completar por la persona ni convertir silencios en cero. Los otros nueve ítems se registran NOT_ASKED; distinguirlos de SIN_RESPUESTA cuando sí se preguntó. Completar la matriz de planificación no sustituye los registros por tarea y pregunta.

## 6. Cierre — 1 minuto, hasta 4 de reserva total

Agradecer según el guion, ofrecer añadir un comentario y confirmar tratamiento de registros. Detener cronómetro/grabación y guardar únicamente lo autorizado. Revisar con el observador las notas y campos vacíos; las interpretaciones no se convierten en citas ni los tiempos se reconstruyen de memoria.

Copiar datos reales a la custodia acordada; conservar borradores y evidencia sólo según consentimiento. Cerrar las pestañas y el perfil exclusivo de esa sesión para evitar exposición al siguiente participante. No borrar el progreso humano ni retirar un perfil con evidencia antes de confirmar custodia/plazo. Preparar otro perfil vacío para la próxima plaza. Si ya no se necesita el servidor, pulsar Ctrl+C en la terminal dedicada que lo inició y comprobar que terminó; no cerrar todos los procesos Node ni sesiones ajenas.

## 7. Revisión del piloto antes de P02–P03

Revisar únicamente después de disponer de datos reales de P01, con las reglas de [versión](protocol-version.md). En la copia de [participant-plan.csv](participant-plan.csv), referenciar las observaciones/interpretaciones y la decisión humana posterior, manteniendo sin rellenar aquello no observado. Los seis focos de revisión son: herramientas sin ayuda, comprensión de anotaciones, uso de notas para decidir, selección frente a registro, siguiente acción y navegación en el dispositivo usado.

No adaptar retrospectivamente P01 ni iniciar P02/P03 por el solo hecho de que la guía exista. Este entregable termina antes de las sesiones: su ejecución corresponde a personas reales bajo supervisión humana.
