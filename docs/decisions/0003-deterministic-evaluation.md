# ADR 0003: Evaluación determinista y trazable

- Estado: Aceptada
- Fecha: 2026-10-26

## Decisión

Evaluar snapshots ligados a un Knowledge Bundle exacto, usar un PRNG seedable, comparar valores estructurados y centralizar el scoring versionado. Cada resultado conserva referencias a reglas y fundamento; los eventos de sesión usan secuencias deterministas.

## Motivo

Una evaluación debe poder reproducirse con el mismo snapshot, decisiones, bundle y entradas temporales explícitas.

## Consecuencias

Un cambio en reglas, bundle, seed o decisiones puede cambiar el resultado y queda identificable. El fingerprint no sustituye la validación jurídica de las fuentes. Las reglas no elegibles en Evaluation no puntúan y las sesiones bloqueadas conservan su estado al restaurarse.
