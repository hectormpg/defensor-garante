# Gate 8L — Recepción documental y Turnado

## Resultado

La misión introductoria conserva el expediente sintético `NOMINA_DIRECT_ROUTING_V1` y cambia la secuencia de trabajo. Al abrir Recepción, las cuatro valoraciones ya no aparecen como formulario permanente. La persona selecciona un pasaje del documento; esa selección activa una valoración, una por vez. La elección se asienta en la hoja de actuación del expediente. Solo después de asentar las cuatro se habilita la revisión y el registro.

El registro de Recepción cambia el estado visible y devuelve a la oficina con Turnado como siguiente actividad. El directorio existente prepara el turno, lo muestra en su bandeja y permite registrarlo en el expediente. Los turnos son sintéticos y no se envían a unidades reales. No se añadió respuesta de área, documento inventado ni fundamento.

La ruta conserva el contrato de decisiones y el controller existentes. El cambio de interfaz se limita a la misión inicial de Práctica; la presentación anterior sigue disponible para los demás casos y modos. No se modificaron reglas, scoring, Evaluación, Case Bank, Knowledge Bundles, Testado ni arte maestro.

## Recorrido reproducible

1. Ejecuta `npm run dev -- --host 127.0.0.1` y abre `http://127.0.0.1:5173/?mesa1Seed=4242`.
2. Selecciona **Entrar a Mesa 1** → **Iniciar recorrido de Recepción**.
3. Abre **Bandeja de solicitudes** → **Abrir actividad**. La primera acción aparece en el propio expediente: seleccionar el párrafo de la solicitud. Puede seleccionarse el pasaje con el ratón o usarse el control accesible junto al texto.
4. Elige **Valorar fragmento seleccionado**. Se abre una valoración. Selecciona una respuesta y **Asentar valoración**; repite la secuencia para Aclaración, Competencia y Publicación. La hoja muestra cada actuación y su pasaje de referencia.
5. Al completar cuatro actuaciones, usa **Revisar y registrar** → **Confirmar registro**. Vuelve a la oficina.
6. Abre **Directorio y turnado** → **Abrir actividad**. Examina la actuación previa, prepara una asignación en el directorio, revisa y registra el turno. La bandeja conserva el turno registrado.

Para repetir las comprobaciones automatizadas: `npm test`, `npm run test:e2e -- --workers=1`, `npm run typecheck` y `npm run build`.

## Evidencia automatizada

- Unitarias: 368 pruebas en 67 archivos, PASS.
- E2E Chromium en serie: 69 pruebas, PASS.
- Entrada táctil real de Playwright, prueba enfocada adicional: PASS.
- Typecheck: PASS.
- Build: PASS. El chunk de oficina 3D sigue en 938.29 kB, como en Gate 8K.
- Integridad: los manifiestos históricos Gate 8G.1 a 8K suman 116 capturas; todas coinciden con SHA-256. El arte maestro `DG-OFFICE-ART-LOCK-001` coincide con el hash de Gate 8K.
- Capturas nuevas: consultar `evidence-manifest.json`; todas son PNG reales de Chromium, no mockups.

## Evaluación humana pendiente

No se declara `HUMAN_GAMEPLAY_APPROVAL=PASS`. Las pruebas automáticas demuestran la secuencia de controles y sus estados, pero no sustituyen observar a una persona que llega sin instrucciones externas. Falta registrar si identifica la primera acción por sí misma, qué hace con el documento, cuándo distingue borrador y registro, si comprende el avance de Recepción a Turnado y dónde duda usando ratón, teclado y dispositivo táctil físico.

```text
AUTOMATED_VERIFICATION=PASS
HUMAN_GAMEPLAY_APPROVAL=PENDING
GATE_8L=READY_FOR_HUMAN_REVIEW
```
