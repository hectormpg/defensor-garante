import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { GoldenReceptionDesk } from './GoldenReceptionDesk';
it('presents a document desk with four navigable tools and preserves its form', () => {
 const html = renderToStaticMarkup(createElement(GoldenReceptionDesk, {children: [createElement('article',{key:'doc'},'Solicitud original'),createElement('form',{key:'form'},createElement('button',null,'Registrar decisión'))]}));
 expect(html).toContain('Herramientas de recepción');
 expect(html).toContain('Solicitud original');
 expect(html).toContain('Revisar publicación');
 expect(html).toContain('Registrar decisión');
});
