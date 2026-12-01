# Control de versión del protocolo

PROTOCOL_VERSION=DG-G8D-1.0.0

Estado: congelado para preparar la ejecución supervisada de P01. Producto de referencia: `d66b6cb571d4bcb662aa02e49e03add785f0b064`. El commit documental que incorpora esta versión no cambia el producto. Su hash se obtiene con `git log -1 --format=%H -- docs/usability/gate-8d/` y se anota en la hoja de sesión junto con el HEAD de producto real.

## Contenido congelado

README, guion del moderador, tarjetas T01–T09, hoja de observación, banco Q01–Q16, reglas de matriz, tres plantillas CSV, revisión de preparación, guía de ejecución y matriz de plazas P01–P03. [protocol-manifest.json](protocol-manifest.json) enumera sus SHA-256 sobre texto UTF-8 con saltos normalizados a LF, para conservar comparabilidad entre checkouts Windows y otras plataformas. El manifiesto se excluye de su propio cálculo. Sus hashes comprueban integridad documental, no resultados de usabilidad.

Núcleo idéntico previsto para P01–P03: T01–T05, agenda objetivo de 26 minutos más hasta cuatro de reserva; Q01, Q02, Q03, Q04, Q05, Q10 y Q12. T06–T09 permanecen fuera del núcleo. Mismo producto, URL y semilla de la guía; registrar condiciones reales, exposición previa, dispositivo y cualquier desviación. Tres personas no permiten una comparación estadística de dispositivos.

## Comparabilidad y revisión del piloto

1. P01 es una plaza piloto, todavía sin persona asignada ni datos. Usar 1.0.0 sin ajustar preguntas durante la sesión para obtener un resultado deseado. Registrar cualquier desviación necesaria y su motivo.
2. Después de la sesión real, el supervisor revisará notas, ayudas, tareas terminadas/interrumpidas, siete respuestas, dificultades de navegación y evidencia autorizada. La ausencia de datos no permite decidir que el instrumento funcionó.
3. Documentar la decisión humana: conservar versión y autorizar P02–P03, o proponer una revisión justificada. Hasta entonces, P02–P03 quedan en espera. No se crea aquí una decisión anticipada.
4. Si cambia el instrumento tras el piloto, preservar 1.0.0 en este commit y publicar una versión nueva con cambios, motivo, fecha de aprobación y manifiesto. Una corrección puramente editorial sube parche; cambios de tareas, ayudas, orden, duración, preguntas o criterios suben versión menor. No sobrescribir registros anteriores ni renumerar IDs existentes.
5. No agrupar P01 con sesiones de otra versión como si fueran equivalentes. Informar resultados por versión y exposición; conservar P01 como evidencia piloto. Un cambio de producto requiere revisión explícita y nuevo registro de condiciones.

Las plantillas y la matriz de plazas se copian para registrar futuras sesiones autorizadas, sin rellenar los originales congelados. Los datos reales se custodian fuera de Git, en la ubicación y por el plazo acordados por el responsable humano; sólo resúmenes desidentificados podrán incorporarse posteriormente con autorización. Los IDs P01–P03 son seudónimos: una grabación o lista de contacto puede hacer identificable a una persona y requiere custodia separada.

HUMAN_TESTING=NOT_STARTED
