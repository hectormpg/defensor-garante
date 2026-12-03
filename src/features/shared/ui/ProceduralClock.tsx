import type { ProceduralClockData } from '../domain/proceduralClock';
import { ClockIcon } from './UgIcons';
import './proceduralClock.css';

export interface ProceduralClockProps {
  readonly data: ProceduralClockData;
  readonly contextNote?: string;
}

export function ProceduralClock({ data, contextNote }: ProceduralClockProps): React.JSX.Element {
  return (
    <aside
      className={`ug-proc-clock ug-proc-clock--${data.tone}`}
      data-testid="ug-procedural-clock"
      data-clock-tone={data.tone}
      data-stage-key={data.stageKey}
      aria-label={`Reloj procesal: ${data.headline}, ${data.toneLabel}`}
    >
      <div className="ug-proc-clock__head">
        <span className="ug-proc-clock__title">
          <ClockIcon style={{ flexShrink: 0 }} />
          <strong>{data.headline}</strong>
        </span>
        <span className="ug-proc-clock__pill" data-testid="ug-procedural-clock-status">
          <span className="ug-proc-clock__dot" aria-hidden="true" />
          {data.toneLabel}
        </span>
      </div>
      <div className="ug-proc-clock__bar" aria-hidden="true">
        <div
          className="ug-proc-clock__fill"
          style={{ width: `${data.progressPercent}%` }}
        />
      </div>
      <p className="ug-proc-clock__detail">
        {data.detailText}
        {contextNote ? ` · ${contextNote}` : ''}
      </p>
    </aside>
  );
}
