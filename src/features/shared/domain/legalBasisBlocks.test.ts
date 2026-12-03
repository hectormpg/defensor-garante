import { describe, expect, it } from 'vitest';
import { UG_CASE_BANK } from '../../casebank/domain/ugCaseBank';
import {
  assembleLegalBasisMotivation,
  evaluateLegalBasisSelection,
  getLegalBasisBlocksForStage,
} from './legalBasisBlocks';

describe('UG LegalBasisBlocks assembly and distractor validation', () => {
  it('provides valid UG legal criteria plus at least one distractor per case in Mesa 2 and Mesa 3', () => {
    for (const entry of UG_CASE_BANK) {
      if (entry.mesa2 && entry.folio !== 'UG-2026-0419') {
        const blocks = getLegalBasisBlocksForStage('MESA2_COMITE', entry.folio);
        expect(blocks.some((b) => !b.isDistractor)).toBe(true);
        expect(blocks.some((b) => b.isDistractor)).toBe(true);
      }
      if (entry.mesa3) {
        const blocks = getLegalBasisBlocksForStage('MESA3_RESOLUTION', entry.folio);
        expect(blocks.some((b) => !b.isDistractor)).toBe(true);
        expect(blocks.some((b) => b.isDistractor)).toBe(true);
      }
    }
  });

  it('assembles coherent motivation text from selected blocks and falls back cleanly when none selected', () => {
    const blocks = getLegalBasisBlocksForStage('MESA2_COMITE', 'UG-2026-0142');
    const fallback = 'Texto base por defecto.';

    expect(assembleLegalBasisMotivation(blocks, [], fallback)).toBe(fallback);

    const validIds = blocks.filter((b) => !b.isDistractor).map((b) => b.id);
    const assembled = assembleLegalBasisMotivation(blocks, validIds, fallback);
    expect(assembled).toContain('Criterio SO/005/2024');
    expect(assembled).toContain('artículos 26 fracción VIII y 111 fracción I');
    expect(assembled.length).toBeGreaterThan(80);
  });

  it('detects distractor selections with descriptive feedback for Mesa 2 and Mesa 3', () => {
    const mesa2Blocks = getLegalBasisBlocksForStage('MESA2_COMITE', 'UG-2026-0308');
    const distractor = mesa2Blocks.find((b) => b.isDistractor)!;
    const valid = mesa2Blocks.find((b) => !b.isDistractor)!;

    const badEval = evaluateLegalBasisSelection(mesa2Blocks, [valid.id, distractor.id], 'Base');
    expect(badEval.selectedCount).toBe(2);
    expect(badEval.hasDistractor).toBe(true);
    expect(badEval.distractorsSelected[0].id).toBe(distractor.id);
    expect(badEval.distractorsSelected[0].distractorFeedback).toBeDefined();

    const mesa3Blocks = getLegalBasisBlocksForStage('MESA3_RESOLUTION', 'UG-2026-0419');
    const validM3Ids = mesa3Blocks.filter((b) => !b.isDistractor).map((b) => b.id);
    const cleanEval = evaluateLegalBasisSelection(mesa3Blocks, validM3Ids, 'Base');
    expect(cleanEval.selectedCount).toBe(validM3Ids.length);
    expect(cleanEval.hasDistractor).toBe(false);
    expect(cleanEval.assembledMotivation).toContain('Criterio 4/22 IACIP');
    expect(cleanEval.assembledMotivation).toContain('Criterio 5/22 IACIP');
  });
});
