import { REPAIR_COST, type Hud as HudState, type Power } from '../game/Demolition';

const POWER_LABEL: Record<Power, string> = {
  wide: 'Raquette élargie',
  slow: 'Balle ralentie',
  multi: 'Multi-balles',
};

type Props = {
  hud: HudState;
  muted: boolean;
  onPause: () => void;
  onUndo: () => void;
  onMute: () => void;
  onRepair: () => void;
  onQuit: () => void;
};

const scroll = (dir: 1 | -1) => window.scrollBy({ top: dir * window.innerHeight * 0.6, behavior: 'smooth' });

/** Tableau de bord : le score et les vies sont eux aussi des briques (+100 chacun, mais on joue à l'aveugle). */
export function Hud({ hud, muted, onPause, onUndo, onMute, onRepair, onQuit }: Props) {
  const paused = hud.phase === 'paused';
  return (
    <div className="hud" role="region" aria-label="Tableau de bord de la démolition">
      <span className="hud-item" data-brick data-bonus="100" data-effect="hud" data-label="le compteur de points">
        Score <b>{hud.score}</b>
      </span>
      <span className="hud-item" data-brick data-bonus="100" data-effect="hud" data-label="le compteur de vies">
        Vies <b aria-label={`${hud.lives} vies`}>{'♥'.repeat(Math.max(hud.lives, 0)) || '–'}</b>
      </span>
      <span className="hud-item">
        Combo <b>×{Math.min(Math.max(hud.combo, 1), 5)}</b>
      </span>
      <span className="hud-item">
        Reste <b>{hud.left}</b>
      </span>
      {hud.power && <span className="hud-power">{POWER_LABEL[hud.power]}</span>}

      <span className="hud-actions">
        <button type="button" className="touch-only" onClick={() => scroll(-1)} aria-label="Remonter la page">
          ▲
        </button>
        <button type="button" className="touch-only" onClick={() => scroll(1)} aria-label="Descendre la page">
          ▼
        </button>
        <button type="button" onClick={onPause} disabled={hud.phase !== 'playing' && !paused}>
          {paused ? 'Reprendre' : 'Pause'}
        </button>
        <button type="button" onClick={onUndo} disabled={!hud.canRepair} title={`Réparer le dernier élément (−${REPAIR_COST})`}>
          Ctrl+Z
        </button>
        <button type="button" onClick={onMute} aria-pressed={muted} aria-label={muted ? 'Activer le son' : 'Couper le son'}>
          {muted ? '🔇' : '🔊'}
        </button>
        <button type="button" onClick={onRepair}>
          Tout réparer
        </button>
        <button type="button" onClick={onQuit}>
          Quitter
        </button>
      </span>
    </div>
  );
}
