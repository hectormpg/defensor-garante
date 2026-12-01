# Gate 8G — evidencia del HUD de oficina

Capturas reales de Chromium para revisar la navegación flotante de seis estaciones. Las escenas 3D, las selecciones del HUD y del mueble, el fallback 2D y Testado se capturaron con Playwright. La aprobación visual humana sigue pendiente.

| Captura | Estado |
| --- | --- |
| `01-office-initial-1440.png` | Oficina 3D inicial |
| `02-station-selected-1440.png` | Recepción seleccionada desde el HUD y panel contextual |
| `03-activity-opened-via-hud-1440.png` | Actividad abierta con acción explícita |
| `04-selected-via-furniture-1440.png` | Selección del mueble con transición dirigida |
| `05-blocked-station-1440.png` | Estación bloqueada y motivo visible en Evaluación |
| `06-testado-context-1440.png` | Acceso contextual a Testado en Práctica |
| `07-return-to-office-1440.png` | Retorno a oficina |
| `08-office-fallback-390.png` | Fallback 2D móvil, una fila desplazable |
| `09-mobile-station-selected-390.png` | Estación seleccionada en móvil |

## Verificación automatizada

- `npm test`: 358 pruebas PASS.
- `npm run typecheck`: PASS.
- `npm run build`: PASS.
- `npm run test:e2e`: 33 pruebas PASS; el runner informó el puerto liberado.
- `git diff --check`: PASS.
- SHA-256 del master `DG-OFFICE-ART-LOCK-001`: `6efe92971fa86b03811d653a30bd6ef7025d42a54a07869242905878cbcb2d3d`.

Las capturas verifican estados de interfaz y flujo automatizado; no sustituyen una sesión de juego ni la revisión visual humana.