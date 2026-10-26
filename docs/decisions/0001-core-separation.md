# ADR 0001: Separar dominio, motor y presentación

- Estado: Aceptada
- Fecha: 2026-10-26

## Decisión

Mantener `domain`, `knowledge`, `cases` y `engine` independientes de React y de APIs del navegador. La UI compone esos contratos y la persistencia queda detrás de `SessionStore`.

## Motivo

Permite probar reglas, estados, snapshots y scoring sin navegador y evita que presentación o almacenamiento cambien el resultado del motor.

## Consecuencias

La UI debe convertir acciones en transiciones explícitas y llamar a interfaces de dominio. Los adaptadores concretos viven en sus capas. Las pruebas de arquitectura verifican estas fronteras.
