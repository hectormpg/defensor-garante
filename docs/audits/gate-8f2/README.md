# Gate 8F.2 — Integración de Testado en la oficina virtual

## Alcance implementado

El ejercicio sintético de Nómina se abre desde un control contextual de la oficina, durante **Práctica**. Es una familiarización documental independiente de las cuatro etapas de Mesa 1. Su registro es formativo, no constituye una decisión jurídica validada y no afecta el expediente activo, sus decisiones ni el scoring de Mesa 1.

El acceso no agrega hotspots ni etapas. El punto contextual está en el encabezado de la oficina de `src/features/mesa1/ui/Mesa1Experience.tsx`; la subpantalla mantiene montado el intento de Mesa 1 y `Volver a la mesa` devuelve a la oficina con el mismo caso y progreso. La portada mantiene Mesa 1 como única entrada principal. Testado no aparece en Evaluación.

El motor de Testado sigue siendo el componente separado Gate 8F.1. Sus intervenciones y registro duran mientras el escritorio permanece abierto; esta integración no agrega persistencia.

## Punto de conexión futuro para expedientes reales

No existe todavía una conexión procesal de Testado a un expediente real ni se debe inferir que todo expediente lo requiere. El punto de activación futuro es el acceso contextual del encabezado de oficina descrito arriba: un adaptador de contenido del caso podrá ofrecer el mismo motor únicamente si la definición validada declara expresamente la necesidad, dispone de evidencia documental suficiente y especifica las condiciones procesales de uso y continuación. La decisión deberá provenir del contenido y del flujo aprobados para ese caso, no de una regla nueva dentro del controller ni de una inferencia del escritorio. El Gate no agrega esa configuración ni liga Nómina sintética con ningún caso actual.

Hasta que se validen esas reglas, evidencias y condiciones, la conexión a expedientes reales permanece **desactivada**. El acceso implementado en este Gate conduce solo al ejercicio sintético de familiarización.

## Evidencia de navegación

Las capturas de Chromium documentan la oficina con WebGL, el control contextual, el escritorio, el registro confirmado y la vuelta al mismo caso:

1. [Oficina virtual](evidence/01-office.png)
2. [Acceso contextual a Testado](evidence/02-testado-contextual-access.png)
3. [Escritorio de Nómina](evidence/03-payroll-desk.png)
4. [Registro formativo confirmado](evidence/04-registered.png)
5. [Regreso a la oficina](evidence/05-return-to-office.png)

Las vistas de Nómina también se capturaron en 1440×900, 1366×768 y 390×844 (archivos `00-inicio-*`, `01-expediente-*`, `02-plumon-*`, `03-intervenciones-*`, `04-deshacer-*`, `05-revision-*`, `06-registro-*` y `07-consulta-*`). El E2E comprueba un contexto WebGL activo, render del diorama, selección de una estación, seis puntos de interacción, cuatro etapas sin cambios y un recorrido equivalente en fallback 2D. Las 28 pruebas E2E pasaron y el ejecutor confirmó la liberación del puerto de Vite. Estas capturas y pruebas son evidencia automatizada del flujo; no sustituyen una revisión humana de arte o jugabilidad.
