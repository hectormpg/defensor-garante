import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { NormativeLibraryModal } from './NormativeLibraryModal';

describe('NormativeLibraryModal', () => {
  it('muestra las 4 secciones normativas UG y sus contenidos clave', () => {
    const markup = renderToStaticMarkup(<NormativeLibraryModal onClose={() => undefined} />);

    expect(markup).toContain('data-testid="normative-library-modal"');
    expect(markup).toContain('role="dialog"');
    expect(markup).toContain('>Plazos UG</h3>');
    expect(markup).toContain('>Testado y Datos Personales</h3>');
    expect(markup).toContain('>Criterios de Comité UG</h3>');
    expect(markup).toContain('>Autoridad Garante</h3>');

    expect(markup).toContain('4 días hábiles');
    expect(markup).toContain('5 días hábiles');
    expect(markup).toContain('10 días hábiles');
    expect(markup).toContain('15 días hábiles');
    expect(markup).toContain('SO/005/2024');
    expect(markup).toContain('Criterio 1/16 IACIP');
    expect(markup).toContain('AG-UG-RRAIP-NNN-2026');
    expect(markup).toContain('https://ugto.mx/ag');
  });

  it('renderiza pestañas de filtro por sección y el botón Volver a la oficina', () => {
    const markup = renderToStaticMarkup(<NormativeLibraryModal onClose={() => undefined} />);

    expect(markup).toContain('>Todas las secciones (4)</button>');
    expect(markup).toContain('>Plazos UG</button>');
    expect(markup).toContain('>Testado y Datos Personales</button>');
    expect(markup).toContain('>Criterios de Comité UG</button>');
    expect(markup).toContain('>Autoridad Garante</button>');
    expect(markup).toContain('>Volver a la oficina</button>');
  });
});
