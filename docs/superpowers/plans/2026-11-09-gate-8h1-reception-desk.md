# Gate 8H.1 — ejecución

Especificación: solicitud del usuario. Base `f919bc9d5efc6d83211c0c51f028747a911acfbc`.

Implementar directamente la Recepción documental de Práctica `NOMINA_DIRECT_ROUTING_V1`, manteniendo el recorrido clásico para las demás variantes/estaciones. El escritorio comparte la superficie y ajuste de documento de Testado y la selección/anotación de Golden. El documento, las valoraciones y la evidencia conviven; las herramientas llevan a secciones concretas, sin pestañas.

- [x] Capturar el flujo previo de escritorio/móvil y sus resultados. Registrar hashes del dominio, oficina/HUD, Testado motor, contenido, piloto y evidencia histórica.
- [x] Añadir pruebas de interacción, persistencia de notas durante el intento, confirmación y paridad exacta de decisiones. Observar los fallos antes de implementar.
- [x] Extraer visor y anotaciones compartidas; integrar la nueva superficie solo en Recepción de la variante objetivo. Reutilizar opciones, validación, constructor de decisión y callback existentes.
- [x] Comparar decisiones y resultados anteriores/nuevos; comprobar Golden, Testado, teclado, móvil, retorno y ausencia de respuestas anticipadas. Ejecutar suites completas, typecheck/build e integridad.
- [x] Revisar capturas reales, realizar revisión independiente, guardar evidencia y commits. Detenerse para revisión humana.

Las notas son apoyo personal de esta sesión de Práctica; no se agregan al contrato de decisión ni sobreviven a recarga/nuevo intento. El producto del piloto sigue identificado por `DG-G8D-1.0.0`, commit `d66b6cb571d4bcb662aa02e49e03add785f0b064`; el protocolo y sus artefactos permanecen intactos. No se inicia trabajo sobre Turnado, Búsqueda o Salida.
