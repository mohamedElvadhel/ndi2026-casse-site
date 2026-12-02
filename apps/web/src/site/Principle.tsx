const CARDS: { title: string; text: string; power?: string }[] = [
  {
    title: 'Tout fonctionne',
    text: 'Le menu vous emmène, le thème change, la bannière retient votre choix, le formulaire envoie, le classement est réel.',
  },
  {
    title: 'Tout se casse',
    text: 'Cassez style.css et le site retombe en HTML brut. La police, le thème, le logo, le menu : chaque élément a sa vraie conséquence.',
    power: 'slow',
  },
  {
    title: 'Ctrl+Z existe',
    text: 'Un regret ? Ctrl+Z répare le dernier élément cassé pour 50 points. Rattraper un débris en vol avec la raquette en rapporte 5.',
  },
  {
    title: 'Le boss : 404',
    text: 'Quand il ne reste plus rien, une page 404 apparaît. Abattez-la pour redémarrer le site et remporter la partie.',
  },
];

export function Principle() {
  return (
    <section id="principe" className="section" aria-labelledby="principe-title">
      <h2 id="principe-title" data-brick data-label="le titre « Le principe »">
        Le principe
      </h2>
      <div className="cards">
        {CARDS.map((c) => (
          <article key={c.title} className="card">
            <h3 data-brick data-power={c.power} data-label={`la carte « ${c.title} »`}>
              {c.title}
            </h3>
            <p data-brick data-label={`le texte « ${c.title} »`}>
              {c.text}
            </p>
          </article>
        ))}
      </div>
      <p className="controls-help" data-brick data-label="l’aide des commandes">
        <b>Commandes</b> · souris ou doigt pour la raquette · <kbd>←</kbd> <kbd>→</kbd> · <kbd>Espace</kbd> lancer /
        pause · <kbd>Ctrl</kbd>+<kbd>Z</kbd> réparer · <kbd>Échap</kbd> pause. Faites défiler la page pendant la partie
        pour amener d’autres éléments sous la balle.
      </p>
    </section>
  );
}
