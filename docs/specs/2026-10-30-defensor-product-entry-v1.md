# Defensor Garante: entrada del producto v1

Estado: propuesta estructural para implementación posterior. No modifica `App.tsx`.

## Situación actual

`src/app/App.tsx` presenta en la raíz el harness Foundation: una fixture de evaluación artificial, selector `ALLOW/DENY`, acciones de guardar/restaurar y un botón secundario para abrir Mesa 1. Es útil para probar el motor, pero comunica un formulario/harness técnico antes de la experiencia del producto.

## Experiencia de entrada propuesta

### Home

La raíz de producción debe presentar una identidad sobria de videojuego profesional:

- marca/título **Defensor Garante**;
- una frase que explique que se practicará la gestión de solicitudes mediante expedientes y decisiones;
- una acción protagonista **“Entrar a la experiencia”**;
- si hay una evaluación Mesa 1 activa, una acción contextual **“Continuar evaluación”** que reanude el Attempt existente;
- sin métricas, tablas, listas de sesiones, panel administrativo ni tarjetas genéricas de módulos.

Al activar la entrada, mostrar la única mesa disponible en v1: **Mesa 1 · Unidad de Transparencia**, con una frase breve sobre su ciclo. Esta selección no necesita un dashboard de módulos; puede ser una sola sección editorial con una acción visible.

### Dentro de Mesa 1

Conservar la entrada actual a Mesa 1 y su elección de Práctica/Evaluación, pero ubicar el caso introductorio en el lugar que corresponda al `purpose`:

- **Familiarízate con la dinámica**: `SERVICIOS_CONTRATO_GOLDEN_V1`, presentado como caso introductorio. Permite recorrer el loop, persistencia y review-only; su resultado no se anuncia como acreditación profesional.
- **Evaluación profesional**: empieza en `FOUNDATIONAL` cuando esté implementado y aprobado. No muestra el Introductory como si fuese evidencia suficiente de competencia.
- **Práctica guiada**: conserva los casos Practice actuales, pistas y feedback formativo.

La distinción `purpose` (función curricular) y `mode` (Práctica/Evaluación, información que se revela y lifecycle) debe permanecer explícita. El Foundational/Applied/Integrated no son modos de UI; son propósitos de caso.

## Harness Foundation

Conservar la fixture técnica para tests y depuración, pero sacarla de la entrada de producción. Recomendación: servirla sólo con `import.meta.env.DEV` bajo una ruta de desarrollo estable, por ejemplo `/__dev/foundation`, y dejar la raíz sin un enlace de producto a ese harness. Si no se introduce router, resolver la ruta en el bootstrap de la aplicación sin modificar el Case Bank ni añadir dependencia. En build de producción, la ruta debe caer al home seguro y no renderizar el selector artificial.

Los tests de engine/store continuarán importando fixture directamente; el harness no será requisito para el funcionamiento del usuario ni para ejecutar la app normal.

## Estructura de pantalla

```text
Defensor Garante
└── Entrar a la experiencia / Continuar evaluación
    └── Mesa 1 · Unidad de Transparencia
        ├── Familiarízate con la dinámica (Golden Introductory)
        ├── Práctica guiada
        └── Evaluación profesional (Foundational y siguientes, cuando sean elegibles)
```

El layout debe sentirse editorial e institucional, con una sola llamada principal y estados de progreso/contexto cuando sean útiles. No agregar contadores de rendimiento, tabla de intentos, sidebar administrativo o navegación permanente de herramientas.

## Navegación y persistencia

- No crear un nuevo Attempt hasta que la persona elija explícitamente una opción/caso.
- “Continuar evaluación” siempre restaura mediante el checkpoint/record validado; no construye un segundo Attempt.
- “Entrar a Mesa 1” no altera el estado del case ni el seed.
- Un caso completado se revisa desde la UI de Mesa 1; el home sólo puede ofrecer “Revisar resultado” si ayuda a reanudar, sin reemplazar el resultado persistido.

## Alcance visual

Sólo estructura y contenido de entrada. No rediseñar OfficeScene, cámara, avatar, materiales, animaciones o TaskWorkspace. Mantener botones/tarjetas accesibles para teclado y no introducir select/dropdown en el flujo jugable.

## Criterios de aceptación futura

1. La raíz de production no muestra fixture Foundation, `ALLOW/DENY` ni selector artificial.
2. El CTA principal lleva a la única Mesa implementada, Mesa 1.
3. Golden aparece como familiarización, sin promesa de acreditar competencia.
4. Foundational aparece como la primera evaluación profesional sólo después de ser elegible.
5. Una evaluación activa se puede continuar sin duplicar Attempt ni perder seed.
6. La ruta Foundation de desarrollo funciona en DEV y no es accesible/renderizada en build production.
7. La entrada no añade lenguaje ni componentes que parezcan dashboard SaaS.
