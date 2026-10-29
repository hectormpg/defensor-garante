# ADR 0003: Evaluaci贸n determinista y trazable

- Estado: Aceptada
- Fecha: 2026-10-26

## Decisi贸n

Evaluar snapshots ligados a un Knowledge Bundle exacto, usar un PRNG seedable, comparar valores estructurados y centralizar el scoring versionado. Cada resultado conserva referencias a reglas y fundamento; los eventos de sesi贸n usan secuencias deterministas.

## Motivo

Una evaluaci贸n debe poder reproducirse con el mismo snapshot, decisiones, bundle y entradas temporales expl铆citas.

## Consecuencias

Un cambio en reglas, bundle, seed o decisiones puede cambiar el resultado y queda identificable. El fingerprint no sustituye la validaci贸n jur铆dica de las fuentes. Las reglas no elegibles en Evaluation no punt煤an y las sesiones bloqueadas conservan su estado al restaurarse.

## Resoluci髇 de producto: decisiones estructuradas en Mesa 1 v1

Ruling: Mesa 1 v1 abandona respuestas de texto libre y adopta decisiones estructuradas por caso. La evaluaci髇 determinista opera sobre IDs sem醤ticos; cualquier string heredado se deriva y no se captura del usuario.

Las opciones visibles pertenecen a cada variante del caso, usan IDs sem醤ticos estables y pueden ordenarse con la seed sin alterar el resultado. Las reglas eval鷄n IDs y valores estructurados, nunca labels de presentaci髇.
