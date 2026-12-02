# Casse-site 🧱

> Défi **Casse-site** (Capgemini) — Nuit de l'Info 2026 · Équipe FST, Université de Nouakchott

Un casse-briques où **les briques sont le site lui-même** : le logo, le menu, le grand titre, les cartes, la bannière cookies, la pub et le pied de page. Chaque élément touché se détache et tombe pour de vrai.

**Démo en ligne** : https://ndi2026-casse-site.vercel.app · **Dépôt** : https://github.com/mohamedElvadhel/ndi2026-casse-site

## Défi visé

| Critère du défi | Notre réponse |
|---|---|
| Originalité de l'approche | Les briques sont de vrais éléments HTML (`data-brick`), pas un dessin : on casse littéralement la page |
| Qualité de la réalisation | Moteur testé (vitest), API sécurisée et testée (supertest), CI GitHub Actions |
| Mécaniques proposées | Éléments solides à 2 coups, combo ×5, bonus cachés : bouton → raquette élargie, cookies → multi-balles, pub → balle ralentie |
| Plaisir | Fissures, chutes en rotation, classement des casseurs |

## Fonctionnalités
- Jeu à la souris, au doigt ou au clavier (← →, Espace, Échap)
- Classement : API Express, validation zod, helmet, limitation de débit
- Stockage PostgreSQL, ou en mémoire si aucune base n'est configurée
- Accessibilité : lien d'évitement, focus visible, annonces `aria-live`, `prefers-reduced-motion` respecté
- Éco-conception : polices système, aucune dépendance graphique, boucle d'animation coupée hors partie

## Lancer en local
1. `cp .env.example .env` (Windows : `copy .env.example .env`)
2. `npm install`
3. Terminal 1 : `npm run dev:api` · Terminal 2 : `npm run dev:web`
4. Ouvrir http://localhost:5173

PostgreSQL (optionnel) : `docker compose up -d db`, puis
`DATABASE_URL=postgres://ndi:ndi_dev_only@localhost:5432/ndi` dans `.env`.

## Architecture
- `apps/web` : React + Vite + TypeScript (`src/game/engine.ts` : logique pure ; `src/game/Game.ts` : rendu et DOM)
- `apps/api` : Express (`/api/health`, `GET|POST /api/scores`)
- `api/index.ts` : point d'entrée Vercel qui sert l'application Express
- `db/init` : schéma SQL

## Tests
`npm test` (vitest + supertest) · `npm run lint` (TypeScript)

## Déploiement
Vercel : build `npm run build`, sortie `apps/web/dist`, fonctions dans `api/`. En-têtes de sécurité et CSP dans `vercel.json`.
Pour un classement persistant, définir `DATABASE_URL` (Neon) et exécuter `db/init/001_schema.sql`.

## Licence
MIT (voir `LICENSE`).
