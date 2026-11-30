import { useEffect, useRef, useState, type ReactNode } from 'react';
import './sceneShell.css';

export interface SceneShellProps {
  readonly sceneId: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly instruction: string;
  readonly onBack?: () => void;
  readonly reducedMotion?: boolean;
  readonly progress?: readonly { readonly label: string; readonly complete: boolean; readonly active?: boolean }[];
  readonly children: ReactNode;
}

export function SceneShell({ sceneId, eyebrow, title, instruction, onBack, reducedMotion = false, progress, children }: SceneShellProps): React.JSX.Element {
  const [arriving, setArriving] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    stageRef.current?.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    if (reducedMotion) { setArriving(false); return; }
    setArriving(true);
    const timer = window.setTimeout(() => setArriving(false), 260);
    return () => window.clearTimeout(timer);
  }, [sceneId, reducedMotion]);
  return (
    <div className={`scene-shell${reducedMotion ? ' scene-shell--reduced-motion' : ''}`} data-scene-id={sceneId}>
      <header className="scene-shell__mission">
        <div className="scene-shell__heading">
          <p className="scene-shell__eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
        </div>
        {onBack && <button type="button" className="scene-shell__back" onClick={onBack}>Volver a la oficina</button>}
        <p className="scene-shell__instruction" aria-live="polite"><span aria-hidden="true">→</span>{instruction}</p>
        {progress && <ol className="scene-shell__progress" aria-label="Progreso de la misión">
          {progress.map(({ label, complete, active }) => <li key={label} className={`${complete ? 'is-complete' : ''}${active ? ' is-active' : ''}`} aria-current={active ? 'step' : undefined}>
            <span aria-hidden="true">{complete ? '✓' : '•'}</span><span>{label}</span>
          </li>)}
        </ol>}
      </header>
      <div ref={stageRef} className={`scene-shell__stage${arriving ? ' is-arriving' : ''}`} aria-label={`Escena: ${title}`} role="region">{children}</div>
    </div>
  );
}
