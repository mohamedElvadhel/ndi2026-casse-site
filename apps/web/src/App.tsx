import { useEffect, useMemo, useRef, useState } from 'react';
import { FakeSite } from './FakeSite';
import { Game, type Hud, type Power } from './game/Game';
import { Leaderboard } from './Leaderboard';

const POWER_LABEL: Record<Power, string> = {
  wide: 'Raquette élargie',
  slow: 'Balle ralentie',
  multi: 'Multi-balles',
};

const REPO_URL = 'https://github.com/mohamedElvadhel/ndi2026-casse-site';

export function App() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [hud, setHud] = useState<Hud | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const game = new Game(stage, canvas, setHud);
    gameRef.current = game;

    const typing = (t: EventTarget | null) =>
      t instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'BUTTON', 'A'].includes(t.tagName);

    const onKey = (down: boolean) => (e: KeyboardEvent) => {
      if (typing(e.target)) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        game.setKey(e.key === 'ArrowLeft' ? 'left' : 'right', down);
      } else if (down && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        game.primaryAction();
      } else if (down && e.key === 'Escape') {
        game.togglePause();
      }
    };
    const keydown = onKey(true);
    const keyup = onKey(false);
    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => game.measure(), 120);
    };

    window.addEventListener('keydown', keydown);
    window.addEventListener('keyup', keyup);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', keydown);
      window.removeEventListener('keyup', keyup);
      window.removeEventListener('resize', onResize);
      game.destroy();
    };
  }, []);

  const phase = hud?.phase ?? 'ready';
  const over = phase === 'won' || phase === 'lost';

  const result = useMemo(
    () =>
      over && hud && hud.broken > 0 && hud.elapsedMs >= 1000
        ? { score: hud.score, bricks: hud.broken, durationMs: hud.elapsedMs }
        : null,
    // Volontaire : le résultat est figé au moment où la partie se termine.
    [over],
  );

  const announce =
    phase === 'won'
      ? `Bravo, le site est entièrement cassé ! ${hud?.score} points.`
      : phase === 'lost'
        ? `Partie terminée : ${hud?.broken} briques cassées, ${hud?.score} points.`
        : phase === 'paused'
          ? 'Pause.'
          : hud?.power
            ? `Bonus : ${POWER_LABEL[hud.power]}.`
            : '';

  return (
    <>
      <a className="skip" href="#jeu">
        Aller au jeu
      </a>
      <header className="top">
        <h1>
          Casse-site <span aria-hidden="true">🧱</span>
        </h1>
        <p>
          Ce site est une brique. Celui-là aussi. Et ce bouton. <strong>Cassez tout.</strong>
        </p>
      </header>

      <main>
        <div className="hud" aria-label="Tableau de bord">
          <span>
            Score <b>{hud?.score ?? 0}</b>
          </span>
          <span>
            Vies <b aria-label={`${hud?.lives ?? 3} vies`}>{'♥'.repeat(Math.max(hud?.lives ?? 3, 0)) || '—'}</b>
          </span>
          <span>
            Briques <b>{hud ? `${hud.left}/${hud.total}` : '—'}</b>
          </span>
          <span>
            Combo <b>×{Math.min(Math.max(hud?.combo ?? 0, 1), 5)}</b>
          </span>
          {hud?.power && <span className="power">{POWER_LABEL[hud.power]}</span>}
        </div>

        <div
          id="jeu"
          ref={stageRef}
          className={`stage phase-${phase}`}
          tabIndex={0}
          aria-describedby="aide"
          onPointerMove={(e) => gameRef.current?.pointerTo(e.clientX)}
          onPointerDown={(e) => {
            gameRef.current?.pointerTo(e.clientX);
            if (phase === 'ready') gameRef.current?.launch();
          }}
        >
          <FakeSite />
          <canvas ref={canvasRef} className="playfield" aria-hidden="true" />

          {phase === 'ready' && (
            <p className="hint">Cliquez, touchez ou appuyez sur Espace pour lancer la balle</p>
          )}
          {(phase === 'paused' || over) && (
            <div className="overlay">
              <p className="overlay-title">
                {phase === 'paused' ? 'Pause' : phase === 'won' ? 'Site détruit 💥' : 'Le site a survécu…'}
              </p>
              {over && (
                <p>
                  {hud?.broken} briques · {hud?.score} points
                </p>
              )}
              {phase === 'paused' ? (
                <button onClick={() => gameRef.current?.togglePause()}>Reprendre</button>
              ) : (
                <button onClick={() => gameRef.current?.reset()}>Réparer le site et rejouer</button>
              )}
            </div>
          )}
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {announce}
        </p>

        <div className="controls">
          <button onClick={() => gameRef.current?.primaryAction()} disabled={over}>
            {phase === 'ready' ? 'Lancer' : phase === 'paused' ? 'Reprendre' : 'Pause'}
          </button>
          <button onClick={() => gameRef.current?.reset()}>Réparer le site</button>
        </div>

        <p id="aide" className="help">
          Souris ou doigt pour déplacer la raquette · <kbd>←</kbd> <kbd>→</kbd> au clavier · <kbd>Espace</kbd> lancer /
          pause · <kbd>Échap</kbd> pause. Les éléments solides demandent deux coups ; le bouton, la bannière cookies et la
          pub cachent des bonus.
        </p>

        <Leaderboard result={result} />
      </main>

      <footer className="bottom">
        Équipe FST · Université de Nouakchott — Nuit de l’Info 2026, défi « Casse-site ».{' '}
        <a href={REPO_URL}>Code source (MIT)</a>
      </footer>
    </>
  );
}
