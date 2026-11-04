import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { GoldenReceptionDesk } from './GoldenReceptionDesk';

it('presents a document desk with four navigable tools and preserves its form', () => {
 const html = renderToStaticMarkup(createElement(GoldenReceptionDesk, {children: [createElement('article',{key:'doc'},'Solicitud original'),createElement('form',{key:'form'},createElement('button',null,'Registrar decisi\u00f3n'))]}));
 expect(html).toContain('Herramientas de recepci\u00f3n');
 expect(html).toContain('Solicitud original');
 expect(html).toContain('Revisar publicaci\u00f3n');
 expect(html).toContain('Registrar decisi\u00f3n');
});

it('keeps the active file and an editable four-part decision summary in the registration review', () => {
 const html = renderToStaticMarkup(createElement(GoldenReceptionDesk, {
  caseLabel: 'Solicitud de contrato Golden',
  summary: [
   { label: 'Informaci\u00f3n solicitada', values: ['Copia del contrato'] },
   { label: 'Aclaraci\u00f3n', values: ['La solicitud permite continuar'] },
   { label: 'Competencia', values: ['Competencia completa'] },
   { label: 'Publicaci\u00f3n', values: ['Parte de la informaci\u00f3n ya est\u00e1 publicada'] },
  ],
  children: createElement('form', null, createElement('button', { type: 'submit' }, 'Registrar decisi\u00f3n')),
 }));
 expect(html).toContain('Expediente activo');
 expect(html).toContain('Solicitud de contrato Golden');
 expect(html).toContain('Resumen de valoraciones');
 expect(html).toContain('Editar competencia');
 expect(html).toContain('Parte de la informaci\u00f3n ya est\u00e1 publicada');
});
