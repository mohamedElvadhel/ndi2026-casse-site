import { COOKIES_RESET_EVENT } from './CookieBanner';

export const REPO_URL = 'https://github.com/mohamedElvadhel/ndi2026-casse-site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <a href={REPO_URL} data-brick data-label="le lien du code source">
        Code source (MIT)
      </a>
      <button
        type="button"
        className="linklike"
        onClick={() => window.dispatchEvent(new Event(COOKIES_RESET_EVENT))}
        data-brick
        data-label="le bouton « Gérer les cookies »"
      >
        Gérer les cookies
      </button>
      <span data-brick data-label="le copyright">
        © 2026 Équipe FST · Université de Nouakchott
      </span>
    </footer>
  );
}
