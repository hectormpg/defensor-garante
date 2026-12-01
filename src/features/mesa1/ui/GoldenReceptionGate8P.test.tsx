import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { GoldenReceptionDesk } from './GoldenReceptionDesk';

const summary = [
  { label: 'Información solicitada', values: [] },
  { label: 'Aclaración', values: [] },
  { label: 'Competencia', values: [] },
  { label: 'Publicación', values: [] },
] as const;

it('states the first action and connects the active valuation to its source document', () => {
  const html = renderToStaticMarkup(createElement(GoldenReceptionDesk, {
    documentContent: createElement('article', null, 'Solicitud original'),
    formContent: createElement('form', { className: 'mesa1-task__form' }),
    summary,
  }));
  expect(html).toContain('Examina la solicitud');
  expect(html).toContain('Hoja de actuación');
  expect(html).toContain('DOCUMENTO FUENTE');
  expect(html).toContain('Solicitud del expediente');
});

it('frames the review as a physical sheet attached to the acting sheet', () => {
  const html = renderToStaticMarkup(createElement(GoldenReceptionDesk, {
    documentContent: createElement('article', null, 'Solicitud original'),
    formContent: createElement('form', { className: 'mesa1-task__form' }),
    summary,
  }));
  expect(html).toContain('golden-desk__review-sheet');
  expect(html).toContain('DOCUMENTO EN REVISIÓN');
});
