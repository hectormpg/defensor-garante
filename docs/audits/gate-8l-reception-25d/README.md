# Gate 8L — Mesa experimental de Recepción 2.5D

Estado de revisión humana: `HUMAN_GAMEPLAY_APPROVAL=PENDING`.

Esta carpeta contiene una vertical slice experimental de Recepción. La solicitud y los datos del ejercicio siguen siendo sintéticos. El trabajo conserva las decisiones que tomó la persona, las citas y su procedencia; las fuentes externas continúan pendientes. El registro queda en modo de solo lectura.

## Comparación visual breve

Las referencias muestran una superficie de trabajo vista desde arriba, papeles con bordes y sombras, una carpeta de expediente y una misión legible. La escena implementada lleva esos rasgos a una mesa CSS con capas y profundidad, una solicitud seleccionable real y una ficha que recibe citas cuando el jugador las vincula. La misión y la siguiente acción responden al estado real del expediente. No se emplearon imágenes de referencia como fondo ni controles simulados dentro de una imagen.

La adaptación móvil apila el escritorio y la ficha, conserva las acciones táctiles y permite desplazar la revisión documental completa; no intenta reducir la composición de escritorio a una miniatura.

## Capturas

Las imágenes completas están en `evidence/`; el manifiesto registra dimensiones y SHA-256.

- `00-familiarizacion-inicial.png`: entrada y misión.
- `01-extraccion-con-procedencia.png`, `02-ficha-corregida.png`: selección, vinculación y rectificación.
- `03-practica-documento-completo.png` a `06-expediente-registrado.png`: práctica y expediente actualizado.
- `07-familiarizacion-movil.png`, `09-revision-movil.png`, `10-revision-movil-referencias.png`, `12-revision-movil-confirmacion.png`, `11-registro-movil.png`: recorrido móvil.
- `08-revision-desktop.png`: revisión previa al registro en escritorio.

## Verificación

- Vitest: 68 archivos, 375 pruebas aprobadas.
- TypeScript: `tsc --noEmit` aprobado.
- Build de producción: aprobado (Vite advierte que el chunk de la escena de oficina supera 500 kB; no es un fallo de build).
- Playwright E2E completo: 76/76 aprobados, incluida oficina WebGL 2.5D/3D, rutas estándar, Evaluación y los flujos de Recepción.
- E2E específico de la mesa experimental repetido después de ajustar la captura móvil: 6/6 aprobados.

Las pruebas automatizadas verifican el recorrido y la regresión técnica; no sustituyen la revisión humana de jugabilidad. No se modificó el arte maestro de la oficina. Esta entrega no inicia Turnado, Búsqueda ni Salida.
