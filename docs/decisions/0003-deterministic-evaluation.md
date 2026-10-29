# ADR 0003: Evaluacion determinista y trazable

- Estado: Aceptada
- Fecha: 2026-10-26

## Decision

Evaluar snapshots ligados a un Knowledge Bundle exacto, usar un PRNG seedable, comparar valores estructurados y centralizar el scoring versionado. Cada resultado conserva referencias a reglas y fundamento; los eventos de sesion usan secuencias deterministas.

## Motivo

Una evaluacion debe poder reproducirse con el mismo snapshot, decisiones, bundle y entradas temporales explicitas.

## Consecuencias

Un cambio en reglas, bundle, seed o decisiones puede cambiar el resultado y queda identificable. El fingerprint no sustituye la validacion juridica de las fuentes. Las reglas no elegibles en Evaluation no puntuan y las sesiones bloqueadas conservan su estado al restaurarse.

## Resolucion de producto: decisiones estructuradas en Mesa 1 v1

Ruling: Mesa 1 v1 abandona respuestas de texto libre y adopta decisiones estructuradas por caso. La evaluacion determinista opera sobre IDs semanticos; cualquier string heredado se deriva y no se captura del usuario.

Las opciones visibles pertenecen a cada variante del caso, usan IDs semanticos estables y pueden ordenarse con la seed sin alterar el resultado. Las reglas evaluan IDs y valores estructurados, nunca labels de presentacion.

Ruling: Cada decision de Mesa 1 utiliza un catalogo explicito de opciones del CaseVariant. Los hechos de una etapa no se reutilizan automaticamente como opciones de otra. Los indicadores de completitud expresan Respondido/Pendiente y nunca correccion previa al feedback.
