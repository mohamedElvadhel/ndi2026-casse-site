import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Hud } from '../game/Demolition';
import { useI18n, type Key } from '../i18n';
import { fmtDuration } from '../site/Leaderboard';

type Props = {
  hud: Hud;
  onReplay: () => void;
  onClose: () => void;
  onSaved: () => void;
};

export function ResultDialog({ hud, onReplay, onClose, onSaved }: Props) {
  const { t } = useI18n();
  const won = hud.phase === 'won';
  const [pseudo, setPseudo] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState<Key | null>(null);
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
      if (!res.ok) {
        setStatus('idle');
        setError(res.status === 429 ? 'err.rate' : 'err.pseudo');
        return;
      }
      setStatus('sent');
      setError(null);
      onSaved();
    } catch {
      setStatus('idle');
      setError('err.generic');
    }
  }

  return (
    <div className="dialog-backdrop">
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="result-title">
        <h2 id="result-title">{won ? t('result.won') : t('result.lost')}</h2>
        <p className="dialog-stats">
          {t('result.stats', { s: hud.score, b: hud.broken, t: fmtDuration(hud.elapsedMs) })}
        </p>

        {canSave && status !== 'sent' && (
          <form onSubmit={save} className="dialog-form">
            <label htmlFor="result-pseudo">{t('result.pseudo')}</label>
            <div className="dialog-row">
              <input
                ref={inputRef}
                id="result-pseudo"
                value={pseudo}
                onChange={(e) => setPseudo(e.target.value)}
                maxLength={20}
                required
                autoComplete="nickname"
                dir="auto"
              />
              <button type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? t('result.sending') : t('result.save')}
              </button>
            </div>
          </form>
        )}
        {status === 'sent' && <p role="status">{t('result.saved')}</p>}
        {error && (
          <p className="dialog-error" role="alert">
            {t(error)}
          </p>
        )}

        <div className="dialog-actions">
          <button type="button" onClick={onReplay}>
            {t('result.replay')}
          </button>
          <button type="button" className="secondary" onClick={onClose}>
            {won ? t('result.close') : t('result.closeRepair')}
          </button>
        </div>
      </div>
    </div>
  );
}
