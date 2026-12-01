# Gate 8I.2 — plan acotado

Base: cd7afd872e7758d5926532642bec5ea0467d0e2b.

1. Proteger por SHA-256 los archivos ajenos al ajuste, incluyendo las 20 capturas modificadas preexistentes. Reproducir contraste y acceso al directorio mediante E2E antes de corregirlos.
2. Mantener el visor compartido y la lectura del documento. Agrupar directorio y bandeja en el lateral de escritorio, con barra persistente de accesos y número de asignaciones; conservar flujo vertical en móvil. Añadir estados locales de presentación y acciones explícitas, sin cambiar IDs ni payloads.
3. Corregir los estilos de retroalimentación solo dentro de Turnado. Habilitar las clases institucionales existentes mediante una propiedad opcional de PracticeFeedback, cuyo comportamiento predeterminado queda intacto.
4. Validar teclado, foco, cancelación/edición de confirmación, solo lectura, ausencia permitida de Recepción y paridad de dominio. Ejecutar unitarias, E2E completas, typecheck, build, diff check e integridad. Capturar escritorio y móvil.
5. Revisar el resultado, registrar implementación y evidencia en commits separados y detenerse para revisión humana.

No se agregan dependencias de Recepción: Práctica conserva su orden libre; Evaluación mantiene sus bloqueos y feedback diferido. No se reconstruye el escritorio ni se altera la oficina, Recepción, Testado o contenido jurídico.
