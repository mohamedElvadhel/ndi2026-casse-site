import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';

export type Score = { id: number; pseudo: string; score: number; bricks: number; durationMs: number };

export const fmtDuration = (ms: number) =>
  `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

type Props = { refreshKey: number; onLoaded: () => void };

export function Leaderboard({ refreshKey, onLoaded }: Props) {
  const { t } = useI18n();
  const [scores, setScores] = useState<Score[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/scores')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error())))
      .then((data: Score[]) => {
        if (!cancelled) {
          setScores(data);
          setError(false);
        }
      })
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  useEffect(() => {
    if (scores || error) onLoaded();
  }, [scores, error, onLoaded]);

  return (
    <section id="classement" className="section" aria-labelledby="classement-title">
      <h2 id="classement-title" data-brick data-label="le titre « Classement »">
        {t('board.title')}
      </h2>
      {error && (
        <p className="notice" data-brick data-label="le message d’erreur">
          {t('board.error')}
        </p>
      )}
      {scores && scores.length === 0 && (
        <p className="notice" data-brick data-label="le classement vide">
          {t('board.empty')}
        </p>
      )}
      {scores && scores.length > 0 && (
        <ol className="board">
          {scores.map((s, i) => (
            <li key={s.id} data-brick data-effect="leaderboard" data-label={`la ligne de ${s.pseudo}`}>
              <span className="rank">{i + 1}</span>
              <span className="who" dir="auto">
                {s.pseudo}
              </span>
              <span className="pts">{t('board.pts', { n: s.score })}</span>
              <span className="meta">{t('board.meta', { b: s.bricks, t: fmtDuration(s.durationMs) })}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
