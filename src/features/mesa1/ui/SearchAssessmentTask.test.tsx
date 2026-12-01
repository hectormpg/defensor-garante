import { describe, expect, it, vi } from 'vitest';
import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFoundationBundle } from '../../../knowledge/fixtures/foundation-bundle';
import { createMesa1CaseVariants } from '../content/caseVariants';
import { createTriplexWorksKnowledgeBundle } from '../content/triplexWorksKnowledgeBundle';
import { createMesa1TriplexWorksVariant } from '../content/triplexWorksCase';
import { createGoldenKnowledgeBundle } from '../content/goldenKnowledgeBundle';
import { createMesa1GoldenVariant } from '../content/caseVariants';
import { createFoundationalScholarshipKnowledgeBundle } from '../content/foundationalScholarshipKnowledgeBundle';
import { createMesa1FoundationalScholarshipVariant } from '../content/foundationalScholarshipCase';
import { SearchAssessmentTask, type SearchAssessmentTaskProps } from './SearchAssessmentTask';
function elements(node: ReactNode): React.ReactElement[] { if (Array.isArray(node)) return node.flatMap(elements); if (!isValidElement(node)) return []; const element = node as React.ReactElement<{ children?: ReactNode }>; return [element, ...elements(element.props.children)]; }
const variant = createMesa1CaseVariants(createFoundationBundle()).find(({ variantId }) => variantId === 'SERVICIOS_BUSQUEDA_INSUFICIENTE_V1')!;
const draft: SearchAssessmentTaskProps['draft'] = { assessment: '', searchGapIds: [], requestedAction: '' };
function props(overrides: Partial<SearchAssessmentTaskProps> = {}): SearchAssessmentTaskProps { return { variant, mode: 'EVALUATION', draft, locked: false, onDraftChange: vi.fn(), onSubmitDecision: vi.fn(), onReturnToOffice: vi.fn(), now: () => '2026-10-28T17:00:00.000Z', ...overrides }; }
describe('SearchAssessmentTask', () => {
  it('offers a documentary reader without revealing pending recovery documents or answers', () => {
    const bundle=createTriplexWorksKnowledgeBundle();const triplex=createMesa1TriplexWorksVariant(bundle);
    const markup=renderToStaticMarkup(SearchAssessmentTask({...props({variant:triplex}),documentary:true,searchRecovery:bundle.searchRecovery} as SearchAssessmentTaskProps));
    expect(markup).toContain('search-document-desk');expect(markup).toContain('Documentos disponibles');
    expect(markup).not.toContain('Convenio modificatorio');expect(markup).not.toContain('CM-OP-CCVE');expect(markup).not.toContain('expected');
  });
  it('keeps identical complete assessment and recovery payloads in classic and documentary presentations', () => {
    const triplexBundle=createTriplexWorksKnowledgeBundle();
    const variants=[...createMesa1CaseVariants(createFoundationBundle()),createMesa1GoldenVariant(createGoldenKnowledgeBundle()),createMesa1FoundationalScholarshipVariant(createFoundationalScholarshipKnowledgeBundle()),createMesa1TriplexWorksVariant(triplexBundle)];
    for(const variant of variants) for(const assessment of variant.options.searchAssessments) {
      const drafts=assessment.id==='SUFFICIENT'?[{assessment:assessment.id,searchGapIds:[],requestedAction:''}]:variant.options.searchActions.flatMap(action=>variant.options.searchGaps.map(gap=>({assessment:assessment.id,searchGapIds:[gap.id],requestedAction:action.id})));
      for(const draft of drafts){const payloads:unknown[]=[];for(const documentary of [false,true]) {const tree=SearchAssessmentTask({...props({variant,draft:draft as SearchAssessmentTaskProps['draft'],onSubmitDecision:decision=>payloads.push(decision)}),documentary} as SearchAssessmentTaskProps);const form=elements(tree).find(element=>element.type==='form')!;(form.props as {onSubmit:(event:{preventDefault():void})=>void}).onSubmit({preventDefault(){}});}expect(payloads).toHaveLength(2);expect(payloads[1]).toEqual(payloads[0]);}
    }
    const variant=variants.at(-1)!;
    for(const action of variant.options.searchRecoveryActions??[]){const payloads:unknown[]=[];for(const documentary of [false,true]){const tree=SearchAssessmentTask({...props({variant,submitted:true,draft:{assessment:'INSUFFICIENT',searchGapIds:[variant.options.searchGaps[0].id],requestedAction:'REQUEST_ADDITIONAL_SEARCH',recoveryActionId:action.id},onSubmitDecision:decision=>payloads.push(decision)}),documentary,searchRecovery:triplexBundle.searchRecovery} as SearchAssessmentTaskProps);const form=elements(tree).filter(element=>element.type==='form').at(-1)!;(form.props as {onSubmit:(event:{preventDefault():void})=>void}).onSubmit({preventDefault(){}});}expect(payloads).toHaveLength(2);expect(payloads[1]).toEqual(payloads[0]);}
  });
  it('reveals documentary recovery content only for a submitted matching action', () => {
    const bundle=createTriplexWorksKnowledgeBundle();const variant=createMesa1TriplexWorksVariant(bundle);
    for(const submitted of [false,true])for(const action of variant.options.searchRecoveryActions??[]){const markup=renderToStaticMarkup(SearchAssessmentTask({...props({variant,submitted:true,draft:{assessment:'INSUFFICIENT',searchGapIds:[variant.options.searchGaps[0].id],requestedAction:'REQUEST_ADDITIONAL_SEARCH',recoveryActionId:action.id}}),documentary:true,searchRecovery:bundle.searchRecovery,recoverySubmitted:submitted,submittedRecoveryActionId:action.id} as SearchAssessmentTaskProps));expect(markup.includes('CM-OP-CCVE')).toBe(submitted&&action.id===bundle.searchRecovery!.conditionalEvidence[0].revealOnActionId);}
  });
  it('renders labeled facts and no text or dropdown controls', () => { const markup = renderToStaticMarkup(SearchAssessmentTask(props())); expect(markup).toContain('Sistemas reportados como verificados'); expect(markup).not.toMatch(/<textarea|<select|<input/); });
  it('submits search gaps as IDs alongside the assessment and action', () => {
    const onSubmitDecision = vi.fn(); const ids = variant.options.searchGaps.slice(0, 2).map(({ id }) => id);
    const tree = SearchAssessmentTask(props({ onSubmitDecision, draft: { assessment: 'INSUFFICIENT', searchGapIds: ids, requestedAction: 'REQUEST_ADDITIONAL_SEARCH' } }));
    const form = elements(tree).find(({ type }) => type === 'form'); (form?.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision.mock.calls[0][0]).toMatchObject({ selectedValue: { assessment: 'INSUFFICIENT', searchGapIds: [...ids].sort(), requestedAction: 'REQUEST_ADDITIONAL_SEARCH' } });
  });
  it('shows a submitted Search decision read-only', () => {
    const taskProps = props({ draft: { assessment: 'SUFFICIENT', searchGapIds: [], requestedAction: '' }, locked: true, submitted: true } as unknown as Partial<SearchAssessmentTaskProps>);
    const markup = renderToStaticMarkup(SearchAssessmentTask(taskProps));
    expect(markup).toContain('Respuesta registrada');
    expect(markup).not.toContain('Registrar valoración');
    expect(markup).toContain('Sistemas reportados como verificados');
  });

  it('keeps Triplex recovery available inside Search while the initial assessment remains locked', () => {
    const triplexBundle = createTriplexWorksKnowledgeBundle();
    const triplex = createMesa1TriplexWorksVariant(triplexBundle);
    const gapId = triplex.options.searchGaps.find(({ expected }) => expected)!.id;
    const markup = renderToStaticMarkup(SearchAssessmentTask({
      ...props({ variant: triplex, submitted: true, locked: false, draft: { assessment: 'INSUFFICIENT', searchGapIds: [gapId], requestedAction: 'REQUEST_ADDITIONAL_SEARCH' } }),
      searchRecovery: triplexBundle.searchRecovery,
      recoveryDraft: '',
      recoverySubmitted: false,
      submittedRecoveryActionId: undefined,
      onRecoveryDraftChange: vi.fn(),
    } as unknown as SearchAssessmentTaskProps));
    expect(markup).toContain('Recuperación de la búsqueda');
    expect(markup).toContain('Buscar documentación que autorice o formalice cambios');
    expect(markup).not.toContain('Convenio modificatorio');
    expect(markup).not.toContain('CM-OP-CCVE-014-2025-01');
    expect(markup).toContain('aria-pressed="false" disabled=""');
    expect(markup).toContain('Registrar recuperación');
  });

  it('reveals the authored conditional agreement only after its matching recovery action is submitted', () => {
    const triplexBundle = createTriplexWorksKnowledgeBundle();
    const triplex = createMesa1TriplexWorksVariant(triplexBundle);
    const gapId = triplex.options.searchGaps.find(({ expected }) => expected)!.id;
    const renderRecovery = (actionId: string) => renderToStaticMarkup(SearchAssessmentTask({
      ...props({ variant: triplex, submitted: true, locked: false, draft: { assessment: 'INSUFFICIENT', searchGapIds: [gapId], requestedAction: 'REQUEST_ADDITIONAL_SEARCH' } }),
      searchRecovery: triplexBundle.searchRecovery,
      recoveryDraft: actionId,
      recoverySubmitted: true,
      submittedRecoveryActionId: actionId,
      onRecoveryDraftChange: vi.fn(),
    } as unknown as SearchAssessmentTaskProps));

    expect(renderRecovery('LOCATE_FORMAL_MODIFICATION')).toContain('CM-OP-CCVE-014-2025-01');
    expect(renderRecovery('REQUEST_SIGNED_ORIGINAL_CONTRACT')).not.toContain('CM-OP-CCVE-014-2025-01');
  });

  it('submits Recovery as a distinct immutable decision within Search', () => {
    const triplexBundle = createTriplexWorksKnowledgeBundle();
    const triplex = createMesa1TriplexWorksVariant(triplexBundle);
    const gapId = triplex.options.searchGaps.find(({ expected }) => expected)!.id;
    const onSubmitDecision = vi.fn();
    const tree = SearchAssessmentTask({
      ...props({ variant: triplex, submitted: true, locked: false, onSubmitDecision, draft: { assessment: 'INSUFFICIENT', searchGapIds: [gapId], requestedAction: 'REQUEST_ADDITIONAL_SEARCH', recoveryActionId: 'LOCATE_FORMAL_MODIFICATION' } }),
      searchRecovery: triplexBundle.searchRecovery, recoverySubmitted: false, onRecoveryDraftChange: vi.fn(),
    } as unknown as SearchAssessmentTaskProps);
    const forms = elements(tree).filter(({ type }) => type === 'form');
    (forms.at(-1)!.props as { onSubmit: (event: { preventDefault(): void }) => void }).onSubmit({ preventDefault: vi.fn() });
    expect(onSubmitDecision).toHaveBeenCalledOnce();
    expect(onSubmitDecision.mock.calls[0][0]).toMatchObject({ decisionPointId: 'mesa1-search-recovery', selectedValue: { actionId: 'LOCATE_FORMAL_MODIFICATION' } });
  });
});
