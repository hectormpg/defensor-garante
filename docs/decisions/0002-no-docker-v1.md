# ADR 0002: Foundation se ejecuta sin Docker

- Estado: Aceptada
- Fecha: 2026-10-26

## Decisión

El bootstrap y la verificación de Foundation usan Node.js, npm, Vite, Vitest y Playwright directamente. Docker no forma parte del flujo de desarrollo ni de las pruebas.

## Motivo

El alcance Foundation es un cliente local sin servicios externos. Añadir contenedores no es necesario para validar sus contratos.

## Consecuencias

Las versiones de herramientas quedan declaradas en `package.json` y `package-lock.json`; Chromium se instala con Playwright para ejecutar el smoke E2E. Si una fase futura agrega servicios, deberá decidir su entorno de ejecución por separado.
