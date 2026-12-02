import { useEffect, useState } from 'react';

export type Score = { id: number; pseudo: string; score: number; bricks: number; durationMs: number };

export const fmtDuration = (ms: number) =>
  `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

type Props = { refreshKey: number; onLoaded: () => void };

export function Leaderboard({ refreshKey, onLoaded }: Props) {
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
        Classement des casseurs
      </h2>
      {error && (
        <p className="notice" data-brick data-label="le message d’erreur">
          Classement indisponible pour le moment.
        </p>
      )}
      {scores && scores.length === 0 && (
        <p className="notice" data-brick data-label="le classement vide">
          Personne n’a encore cassé ce site. La première place est libre.
        </p>
      )}
      {scores && scores.length > 0 && (
        <ol className="board">
          {scores.map((s, i) => (
            <li key={s.id} data-brick data-effect="leaderboard" data-label={`la ligne de ${s.pseudo}`}>
              <span className="rank">{i + 1}</span>
              <span className="who">{s.pseudo}</span>
              <span className="pts">{s.score} pts</span>
              <span className="meta">
                {s.bricks} éléments · {fmtDuration(s.durationMs)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
