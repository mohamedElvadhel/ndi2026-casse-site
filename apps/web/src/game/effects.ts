// Ce qui casse vraiment quand une brique tombe : chaque effet est réversible (Ctrl+Z, réparation).

type Effect = { apply: () => string; revert: () => void };

const html = () => document.documentElement;
const TITLE = "Casse-site · Nuit de l'Info 2026";
const FAVICON = '/favicon.svg';
const BOOM_ICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ctext y='26' font-size='26'%3E%F0%9F%92%A5%3C/text%3E%3C/svg%3E";

function setFavicon(href: string) {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (link) link.href = href;
}

const EFFECTS: Record<string, Effect> = {
  stylesheet: {
    apply: () => {
      html().classList.remove('styled');
      return 'style.css a été supprimé : bienvenue dans le HTML brut de 1995.';
    },
    revert: () => html().classList.add('styled'),
  },
  font: {
    apply: () => {
      html().classList.add('font-broken');
      return 'La police est tombée. Le navigateur improvise.';
    },
    revert: () => html().classList.remove('font-broken'),
  },
  theme: {
    apply: () => {
      html().classList.add('chaos');
      html().style.setProperty('--chaos', `${60 + Math.round(Math.random() * 240)}deg`);
      return 'Sélecteur de thème cassé : les couleurs partent en vrille.';
    },
    revert: () => {
      html().classList.remove('chaos');
      html().style.removeProperty('--chaos');
    },
  },
  title: {
    apply: () => {
      document.title = '💥 Casse-site';
      setFavicon(BOOM_ICON);
      return "Le logo est tombé, et l'onglet avec lui.";
    },
    revert: () => {
      document.title = TITLE;
      setFavicon(FAVICON);
    },
  },
  cookies: {
    apply: () => 'Bannière cassée : tous les cookies ont été acceptés 🍪 (pour de faux, promis).',
    revert: () => {},
  },
  nav: {
    apply: () => 'Un lien du menu ne mène plus nulle part.',
    revert: () => {},
  },
  form: {
    apply: () => "Bouton d'envoi cassé : le formulaire ne part plus. Ctrl+Z pour le réparer.",
    revert: () => {},
  },
  hud: {
    apply: () => 'Vous avez cassé le tableau de bord : +100, mais vous jouez à l’aveugle.',
    revert: () => {},
  },
  leaderboard: {
    apply: () => 'Une ligne du classement a disparu. Personne ne saura.',
    revert: () => {},
  },
};

const applied = new Set<string>();

export function applyEffect(name: string | undefined): string | null {
  const effect = name ? EFFECTS[name] : undefined;
  if (!name || !effect) return null;
  applied.add(name);
  return effect.apply();
}

export function revertEffect(name: string | undefined, stillBroken: boolean): void {
  // Un effet n'est annulé que si plus aucune brique de ce type n'est cassée.
  if (!name || stillBroken || !EFFECTS[name]) return;
  EFFECTS[name].revert();
  applied.delete(name);
}

export function revertAllEffects(): void {
  for (const name of applied) EFFECTS[name].revert();
  applied.clear();
}
