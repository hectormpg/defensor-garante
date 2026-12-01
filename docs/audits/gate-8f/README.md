# Gate 8F — Testado formativo de Nómina

Slice jugable en rama independiente feat/testado-gate-8f. Entrada: npm run dev, abrir la página principal, Entrar a Testado → Abrir expediente de Nómina.

## Alcance y procedencia

Los doce campos (IDs, nombres y valores) provienen de src/cases/payrollCase.ts del piloto AI Studio a46623138de15472696a136cbb27c464b780a501. Se reconstruyó un recibo sintético completo con esos campos y metadatos del documento. No se importaron reglas, claves esperadas, pistas, comité, puntuación, fundamentos ni certificado. La firma textual original se proyecta como SVG sintético para ejercitar el comportamiento de imagen; no se presenta como firma real o asset biométrico original.

El registro es formativo y sólo vive en memoria mientras el módulo permanece abierto. Salir o recargar lo descarta. No hay evaluación jurídica, exportación ni eliminación segura de información. El original sigue presente bajo la capa visual; esta herramienta de aprendizaje no produce documentos electrónicos saneados.

## Arquitectura y comparación

Se mantiene la aplicación existente y se añade una entrada en App. TestadoDesk presenta documento, herramientas, resumen y diálogo nativo accesible. payroll.ts contiene datos de presentación; state.ts contiene intervenciones, historial de undo y registro bloqueado. No depende del controller, Knowledge Bundles, scoring ni persistencia de Mesa 1. No existe un servicio evaluador o de almacenamiento paralelo.

Del piloto se conservan conceptualmente documento profesional, selección directa de campos, plumón, deshacer, controles de lectura, imagen/etiqueta semántica y revisión de actuaciones. La composición visual usa papel, azul institucional, oro y amarillo; no reproduce sellos institucionales ni una transición a Comité. Se descarta el arrastre original y se usa una sola activación semántica onClick, con soporte nativo de teclado y tap. Se pueden intervenir varios campos mediante activaciones sucesivas. El historial permite corregir sobretestado antes del registro.

## Doble evento

Ejecutar desde este checkout:

    node docs/audits/gate-8f/legacy-double-event.mjs C:/Desarrollo/Defensor_gmni_reference

La prueba usa Vite y Playwright ya instalados. Verifica el commit y monta los dos componentes originales sin modificarlos, con un dossier mínimo y stubs para iconos, assets y consulta de etiquetas. Un clic real de Chromium produjo dos llamadas al toggle. La prueba confirma el defecto en ese fixture; no constituye una ejecución de toda la aplicación original. El original quedó limpio.

En la implementación nueva, tests/e2e/testado.spec.ts comprueba clic consecutivo, Enter, Espacio y tap: una activación cambia una vez el estado. No se conecta onMouseUp a la intervención.

## Evidencia automatizada real

Capturas en 1440×900 y 390×844, generadas por la prueba E2E. Cada enlace tiene una variante móvil con sufijo -390:

| Momento | Escritorio | Móvil |
|---|---|---|
| Expediente abierto | [01](evidence/01-expediente-1440.png) | [01](evidence/01-expediente-390.png) |
| Plumón activo | [02](evidence/02-plumon-1440.png) | [02](evidence/02-plumon-390.png) |
| Intervenciones | [03](evidence/03-intervenciones-1440.png) | [03](evidence/03-intervenciones-390.png) |
| Deshacer | [04](evidence/04-deshacer-1440.png) | [04](evidence/04-deshacer-390.png) |
| Revisión previa | [05](evidence/05-revision-1440.png) | [05](evidence/05-revision-390.png) |
| Registro confirmado | [06](evidence/06-registro-1440.png) | [06](evidence/06-registro-390.png) |
| Consulta posterior | [07](evidence/07-consulta-1440.png) | [07](evidence/07-consulta-390.png) |

No son sesiones humanas de usabilidad. El viewport móvil y el contexto táctil fueron emulados en Chromium. Falta probar dispositivos reales y lector de pantalla humano.

## Verificación

- Unitarias: 353/353; cuatro nuevas de estado, undo, selección múltiple, registro/inmutabilidad, fuente e imagen.
- Typecheck y build: PASS. Permanece el aviso previo de tamaño del chunk OfficeScene.
- E2E focal: tres pruebas nuevas para escritorio, móvil y contexto touch. La suite completa conserva las 22 pruebas existentes.
- La primera regresión completa se contaminó al lanzar otra ejecución sobre test-results; ambas terminaron y liberaron puertos. Una ejecución posterior aislada con dos workers tuvo un timeout de 30 s en la prueba de Práctica WebGL existente (24/25); no se alteraron pruebas, producto ni timeouts para ocultarlo. La suite completa pasó después con un worker: 25/25 en 1,7 min, exit 0, puerto 54541 liberado. La ejecución final del comando oficial sin flags pasó con dos workers: 25/25 en 58,3 s, exit 0, puerto 58182 liberado. Persiste la posibilidad de variación temporal de render WebGL en este entorno.
- Maestro: SHA-256 esperado 6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d.
- El diff de producto se limita a la entrada de App, el módulo nuevo y su inclusión en Vitest. Mesa 1, oficina, dominio, scoring, bundles y Gate 8D no se editaron.

## Límites para revisión humana

Sólo un expediente; sin Comité ni siguiente caso. Sin orientación jurídica, valoración correcta/incorrecta, certificación, persistencia o exportación. Los controles ajustan el tamaño de lectura en lugar de replicar el escalado y la paginación fija del piloto; este recibo es una sola pieza continua. El documento conserva todos sus valores fuente aunque una marca los oculte visualmente. El registro bloquea esta sesión de UI y se pierde al salir, tal como avisa el módulo.

La rama del piloto humano Gate 8D recibe únicamente el commit de documentación Gate 8E; ninguna implementación de Testado. No mezclar datos humanos entre builds sin autorización.

## Cierre

GATE_8F=PASS
TESTADO_PLAYABLE=YES
DOCUMENT_INTERACTION=PASS
DOUBLE_TOGGLE_REGRESSION=PASS
DOMAIN_ISOLATION=PASS
MESA1_REGRESSION=PASS
MASTER_REFERENCE_INTEGRITY=PASS

Commit documental Gate 8E en rama de piloto: 19c9ff7576db061d3e4386ae96d520509e48f549.
Commit de implementación aislada: 26934d9010661d76179822d1842e8012ac8ee7b7.
El commit que contiene este informe agrega evidencia y el fixture de reproducción del original. No modifica producto.