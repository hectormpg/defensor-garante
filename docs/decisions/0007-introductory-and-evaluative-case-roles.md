# ADR 0007: Roles pedagógicos de casos Introductory y evaluativos

Date: 2026-10-30. Status: accepted as product design; implementation deferred.

## Context

El Golden vertical slice `SERVICIOS_CONTRATO_GOLDEN_V1` demuestra selección, cuatro etapas, persistencia, cierre y review-only, pero sus labels, roles de custodia y evidencia hacen visible la respuesta. Es adecuado para aprender la dinámica de juego y observar el lifecycle; no demuestra por sí solo aplicación profesional suficiente.

El Case Bank actual tiene familias `NOMINA`, `SERVICIOS_PROFESIONALES` y `BECA_APOYO`. La variante Practice `BECA_SOLICITUD_MULTIAREA_V1` ya plantea convocatorias, registros de entrega, montos agregados, dos periodos y varias áreas, sin habilitar evaluación. Es una mejor base temática para un nuevo caso que integrar más hechos al contrato Golden.

## Decision

- Conservar el Golden actual con propósito `INTRODUCTORY`; no borrarlo, elevar su dificultad ni presentarlo como suficiente para competencia profesional.
- Diseñar un caso separado `BECA_APOYO_FOUNDATIONAL_V1`, propósito `FOUNDATIONAL`, con hechos, custodios, evidencia, IDs y expected decisions propios. No promover la variante Practice existente ni inferir expected decisions desde sus labels.
- Distinguir `purpose` curricular de modo `PRACTICE`/`EVALUATION`, severidad, dificultad numérica y acreditación.
- La progresión conceptual es `INTRODUCTORY → FOUNDATIONAL → APPLIED → INTEGRATED`. Introductory será recomendado pero no gate obligatorio. Ningún Introductory acredita. Foundational aporta la primera evidencia de aplicación; la acreditación formal requiere niveles evaluativos apropiados y política de competencias aprobada.
- Difficulty nunca se fabricará con ambigüedad, hechos ocultos, distractores absurdos o doctrinas que permitan dos salidas equivalentes.
- El nuevo caso termina en Mesa 1: continuar la búsqueda material pendiente. No incluye datos personales, clasificación, testado, reserva, Comité, recurso ni autoridad garante.

## Rejected alternatives

- Promover o completar `SERVICIOS_CONTRATO_GOLDEN_V1`: confundiría su valor demostrativo con competencia y filtraría respuestas por el diseño actual.
- Promover `BECA_SOLICITUD_MULTIAREA_V1`: sus hechos son un resumen escaso; no contiene evidencia longitudinal suficiente y sigue Practice-only.
- Diseñar una salida profesional integradora antes de soportar reglas cross-stage: el motor actual evalúa cada Decision por separado y no prueba la consistencia entre Search y Response.

## Consequences

- Se añade metadato pedagógico `purpose` separado del campo `difficulty` existente.
- Antes de declarar el Foundational listo, el evaluador debe poder valorar una regla transversal de coherencia entre decisiones de etapas sin duplicar penalización.
- El bundle Foundational requiere Rules nuevas específicas y tests. Puede reutilizar referencias normativas vigentes sólo tras validar proposición/regla; ninguna Rule queda aprobada por este ADR.
- `App.tsx` debe dejar de mostrar la fixture Foundation en la raíz de production; el harness subsiste sólo para desarrollo/tests.
- No cambian scoring, umbrales 85/75, configuración de acreditación, Case Bank ni UI en este Gate documental.

## Sources and scope

La propuesta se fundamenta pedagógicamente en las competencias baseline C1–C4 y, normativamente, sólo propone revisar referencias ya existentes de la Ley de Transparencia estatal vigente: artículos 3, 4, 118, 124, 125, 126 y 130. El source institucional DRH del contrato Golden no se reutiliza para el caso de becas. Las referencias candidatas no son aprobación jurídica del nuevo expediente.

No incluye Mesa 2, testado, clasificación, versión pública, Comité, nuevas dependencias, cambios 3D ni expansión de casos fuera de este primer Foundational.
