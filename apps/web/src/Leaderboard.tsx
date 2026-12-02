import { useCallback, useEffect, useState, type FormEvent } from 'react';

type Score = { id: number; pseudo: string; score: number; bricks: number; durationMs: number };
type Result = { score: number; bricks: number; durationMs: number };

const fmt = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

export function Leaderboard({ result }: { result: Result | null }) {
  const [scores, setScores] = useState<Score[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pseudo, setPseudo] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/scores');
      if (!res.ok) throw new Error();
      setScores(await res.json());
      setError(null);
    } catch {
      setError('Classement indisponible pour le moment.');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setStatus('idle');
  }, [result]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!result) return;
    setStatus('sending');
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pseudo: pseudo.trim(), ...result }),
      });
      if (res.status === 429) throw new Error('Trop d’envois, réessayez dans une minute.');
      if (!res.ok) throw new Error('Pseudo invalide (lettres, chiffres, espaces, - _ .).');
      setStatus('sent');
      setError(null);
      await load();
    } catch (err) {
      setStatus('idle');
      setError(err instanceof Error ? err.message : 'Envoi impossible.');
    }
  }

  return (
    <section className="panel" aria-labelledby="lb-title">
      <h2 id="lb-title">Classement des casseurs</h2>

      {result && status !== 'sent' && (
        <form className="lb-form" onSubmit={submit}>
          <label htmlFor="pseudo">Votre pseudo ({result.score} pts)</label>
          <div className="lb-row">
            <input
              id="pseudo"
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              maxLength={20}
              required
              autoComplete="nickname"
            />
            <button type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Envoi…' : 'Enregistrer'}
            </button>
          </div>
        </form>
      )}
      {status === 'sent' && <p role="status">Score enregistré ✔</p>}
      {error && <p className="error" role="alert">{error}</p>}

      {scores && scores.length === 0 && <p>Personne n’a encore cassé le site. À vous !</p>}
      {scores && scores.length > 0 && (
        <ol className="lb-list">
          {scores.map((s) => (
            <li key={s.id}>
              <span className="lb-pseudo">{s.pseudo}</span>
              <span>{s.score} pts</span>
              <span className="muted">
                {s.bricks} briques · {fmt(s.durationMs)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
