import { useEffect, useState } from 'react';

const KEY = 'casse-site:cookies';
export const COOKIES_RESET_EVENT = 'casse-site:cookies-reset';

const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

/** Bannière fonctionnelle : le choix est vraiment enregistré, et « Gérer les cookies » la fait revenir. */
export function CookieBanner() {
  const [choice, setChoice] = useState<string | null>(read);

  useEffect(() => {
    const reset = () => setChoice(null);
    window.addEventListener(COOKIES_RESET_EVENT, reset);
    return () => window.removeEventListener(COOKIES_RESET_EVENT, reset);
  }, []);

  const decide = (value: 'acceptes' | 'refuses') => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* stockage indisponible : la bannière reviendra à la prochaine visite */
    }
    setChoice(value);
  };

  if (choice) return null;

  return (
    <div
      className="cookies"
      role="region"
      aria-label="Cookies"
      data-brick
      data-effect="cookies"
      data-power="multi"
      data-label="la bannière cookies"
    >
      <p>
        🍪 Ce site n’utilise qu’un seul « cookie » : votre réponse à cette bannière, gardée dans votre navigateur. Aucun
        traceur, aucune pub.
      </p>
      <div className="cookies-actions">
        <button type="button" onClick={() => decide('acceptes')}>
          Accepter
        </button>
        <button type="button" className="secondary" onClick={() => decide('refuses')}>
          Refuser
        </button>
      </div>
    </div>
  );
}
