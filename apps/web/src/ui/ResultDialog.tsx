import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Hud } from '../game/Demolition';
import { fmtDuration } from '../site/Leaderboard';

type Props = {
  hud: Hud;
  onReplay: () => void;
  onClose: () => void;
  onSaved: () => void;
};

export function ResultDialog({ hud, onReplay, onClose, onSaved }: Props) {
  const won = hud.phase === 'won';
  const [pseudo, setPseudo] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const canSave = hud.broken > 0 && hud.elapsedMs >= 1000;

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pseudo: pseudo.trim(),
          score: hud.score,
          bricks: hud.broken,
          durationMs: hud.elapsedMs,
        }),
      });
      if (res.status === 429) throw new Error('Trop d’envois, réessayez dans une minute.');
      if (!res.ok) throw new Error('Pseudo invalide : lettres, chiffres, espaces, - _ . (20 max).');
      setStatus('sent');
      setError(null);
      onSaved();
    } catch (err) {
      setStatus('idle');
      setError(err instanceof Error ? err.message : 'Envoi impossible.');
    }
  }

  return (
    <div className="dialog-backdrop">
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="result-title">
        <h2 id="result-title">{won ? 'Site redémarré 🎉' : 'Le site a survécu… en partie'}</h2>
        <p className="dialog-stats">
          <b>{hud.score}</b> points · <b>{hud.broken}</b> éléments cassés · {fmtDuration(hud.elapsedMs)}
        </p>

        {canSave && status !== 'sent' && (
          <form onSubmit={save} className="dialog-form">
            <label htmlFor="result-pseudo">Votre pseudo pour le classement</label>
            <div className="dialog-row">
              <input
                ref={inputRef}
                id="result-pseudo"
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
        {error && (
          <p className="dialog-error" role="alert">
            {error}
          </p>
        )}

        <div className="dialog-actions">
          <button type="button" onClick={onReplay}>
            Rejouer
          </button>
          <button type="button" className="secondary" onClick={onClose}>
            {won ? 'Fermer' : 'Réparer et fermer'}
          </button>
        </div>
      </div>
    </div>
  );
}
