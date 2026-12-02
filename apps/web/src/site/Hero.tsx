type Props = { onStart: () => void; brickCount: number };

export function Hero({ onStart, brickCount }: Props) {
  return (
    <section id="accueil" className="hero" aria-labelledby="hero-title">
      <p className="eyebrow" data-brick data-label="le sur-titre">
        Nuit de l’Info 2026 · Défi « Casse-site »
      </p>
      <h1 id="hero-title" data-brick data-label="le grand titre">
        Ce site fonctionne.
        <br />
        Pour l’instant.
      </h1>
      <p className="lead" data-brick data-label="l’accroche">
        Chaque lien, chaque bouton, chaque titre de cette page marche vraiment. Et chacun peut être cassé — avec de
        vraies conséquences. Vous êtes la balle.
      </p>
      <div className="hero-actions">
        <button
          type="button"
          className="cta"
          onClick={onStart}
          data-brick
          data-power="wide"
          data-label="le bouton « Lancer la démolition »"
        >
          Lancer la démolition
        </button>
        <a href="#classement" className="ghost" data-brick data-label="le lien vers le classement">
          Voir le classement →
        </a>
      </div>
      <ul className="stats" aria-label="En chiffres">
        <li data-brick data-label="le compteur d’éléments">
          <b>{brickCount || '…'}</b> éléments cassables
        </li>
        <li data-brick data-label="le compteur de conséquences">
          <b>9</b> vraies conséquences
        </li>
        <li data-brick data-label="le compteur de boss">
          <b>1</b> page 404 à abattre
        </li>
      </ul>
    </section>
  );
}
