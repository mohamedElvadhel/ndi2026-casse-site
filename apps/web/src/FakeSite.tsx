// Le « site » à casser : chaque élément marqué data-brick devient une brique.
// data-hp="2" : élément solide (2 coups). data-power : bonus libéré quand il casse.

export function FakeSite() {
  return (
    <div className="site" aria-label="Site à casser">
      <header className="site-header">
        <span className="site-logo" data-brick data-hp="2" data-label="le logo">
          FST·NDI
        </span>
        <nav className="site-nav" aria-label="Menu du site à casser">
          {['Accueil', 'Défis', 'Équipe', 'Blog', 'Contact'].map((item) => (
            <span key={item} className="site-link" data-brick data-label={`le lien ${item}`}>
              {item}
            </span>
          ))}
        </nav>
      </header>

      <section className="site-hero">
        <h2 className="site-title" data-brick data-hp="2" data-label="le grand titre">
          Le site parfait n’existe pas
        </h2>
        <p className="site-lead" data-brick data-label="le paragraphe d’accroche">
          Responsive, accessible, rapide… et pourtant si fragile.
        </p>
        <span className="site-cta" data-brick data-power="wide" data-label="le bouton d’action">
          Commencer →
        </span>
      </section>

      <div className="site-cards">
        {[
          ['Performance', 'Score Lighthouse 100'],
          ['Accessibilité', 'Contrastes AA'],
          ['Sécurité', 'En-têtes stricts'],
        ].map(([title, text]) => (
          <article key={title} className="site-card">
            <h3 data-brick data-label={`la carte ${title}`}>
              {title}
            </h3>
            <p data-brick data-label={`le texte ${title}`}>
              {text}
            </p>
          </article>
        ))}
      </div>

      <div className="site-extras">
        <div className="site-cookies" data-brick data-power="multi" data-label="la bannière cookies">
          🍪 Ce site utilise des cookies
        </div>
        <div className="site-ad" data-brick data-power="slow" data-label="la publicité">
          PUB · Vous avez gagné !
        </div>
        <div className="site-popup" data-brick data-hp="2" data-label="la popup newsletter">
          ✉ Newsletter ?
        </div>
      </div>

      <footer className="site-footer">
        {['Mentions légales', 'Plan du site', '© 2026'].map((item) => (
          <span key={item} data-brick data-label={`le pied de page ${item}`}>
            {item}
          </span>
        ))}
      </footer>
    </div>
  );
}
