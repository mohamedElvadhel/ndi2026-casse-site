/** Le boss final : apparaît quand tout le site est cassé. Casser les trois chiffres redémarre le site. */
export function NotFound() {
  return (
    <div className="void" aria-live="assertive">
      <div className="void-digits" aria-label="Erreur 404">
        {['4', '0', '4'].map((d, i) => (
          <span key={i} data-brick data-final data-hp="2" data-label={`le chiffre ${d}`}>
            {d}
          </span>
        ))}
      </div>
      <p className="void-title">Page introuvable : vous avez tout cassé.</p>
      <p className="void-hint">Abattez le 404 pour redémarrer le site.</p>
    </div>
  );
}
