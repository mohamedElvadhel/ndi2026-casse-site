import { useRef, useState, type FormEvent } from 'react';

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'ok'; ticket: number } | { kind: 'error'; text: string };

/** Formulaire réel (POST /api/reports)… sauf si on a cassé son bouton d'envoi. */
export function ReportForm() {
  const [element, setElement] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const submitRef = useRef<HTMLButtonElement>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (submitRef.current?.classList.contains('brick-broken')) {
      setStatus({ kind: 'error', text: 'Le bouton d’envoi est cassé : impossible d’envoyer. Ctrl+Z pour le réparer.' });
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ element: element.trim(), message: message.trim() }),
      });
      if (res.status === 429) throw new Error('Trop de signalements, réessayez dans une minute.');
      if (!res.ok) throw new Error('Vérifiez les deux champs (sans < ni >).');
      const { ticket } = (await res.json()) as { ticket: number };
      setStatus({ kind: 'ok', ticket });
      setElement('');
      setMessage('');
    } catch (err) {
      setStatus({ kind: 'error', text: err instanceof Error ? err.message : 'Envoi impossible.' });
    }
  }

  return (
    <section id="signaler" className="section" aria-labelledby="signaler-title">
      <h2 id="signaler-title" data-brick data-label="le titre « Signaler une casse »">
        Signaler une casse
      </h2>
      <p className="section-intro" data-brick data-label="l’intro du formulaire">
        Quelque chose ne marche plus ? C’est sûrement vous. Signalez-le quand même : le formulaire fonctionne… tant que
        son bouton tient debout.
      </p>
      <form className="report" onSubmit={submit} noValidate={false}>
        <div className="field" data-brick data-label="le champ « Élément cassé »">
          <label htmlFor="report-element">Élément cassé</label>
          <input
            id="report-element"
            value={element}
            onChange={(e) => setElement(e.target.value)}
            maxLength={60}
            required
            placeholder="ex. le menu"
          />
        </div>
        <div className="field" data-brick data-label="le champ « Que s’est-il passé ? »">
          <label htmlFor="report-message">Que s’est-il passé ?</label>
          <textarea
            id="report-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={280}
            required
            rows={3}
            placeholder="Il était là, puis une balle est passée."
          />
        </div>
        <button
          ref={submitRef}
          type="submit"
          className="cta small"
          disabled={status.kind === 'sending'}
          data-brick
          data-effect="form"
          data-label="le bouton d’envoi"
        >
          {status.kind === 'sending' ? 'Envoi…' : 'Envoyer le signalement'}
        </button>
        <p className="form-status" role="status">
          {status.kind === 'ok' && `Ticket #${status.ticket} enregistré. Notre équipe de réparation (personne) est prévenue.`}
          {status.kind === 'error' && <span className="error">{status.text}</span>}
        </p>
      </form>
    </section>
  );
}
