const LINKS: [string, string][] = [
  ['#principe', 'Le principe'],
  ['#classement', 'Classement'],
  ['#signaler', 'Signaler une casse'],
];

type Props = { dark: boolean; onToggleTheme: () => void };

export function SiteHeader({ dark, onToggleTheme }: Props) {
  return (
    <header className="site-header">
      <a href="#accueil" className="logo" data-brick data-hp="2" data-effect="title" data-label="le logo">
        Casse<span aria-hidden="true">/</span>site
      </a>

      <nav aria-label="Navigation principale">
        <ul>
          {LINKS.map(([href, text]) => (
            <li key={href}>
              <a href={href} data-brick data-effect="nav" data-label={`le lien « ${text} »`}>
                {text}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="header-tools">
        <span className="file-chip" data-brick data-effect="stylesheet" data-label="style.css" title="La feuille de style du site">
          style.css
        </span>
        <span className="file-chip" data-brick data-effect="font" data-label="la police" title="La police du site">
          police.woff2
        </span>
        <button
          type="button"
          className="theme-toggle"
          aria-pressed={dark}
          onClick={onToggleTheme}
          data-brick
          data-effect="theme"
          data-label="le sélecteur de thème"
        >
          {dark ? '☀️ Clair' : '🌙 Sombre'}
        </button>
      </div>
    </header>
  );
}
