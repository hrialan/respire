// Respire — le mot de la mer.
//
// Une surprise qui n'existe qu'au bout de la séance : un court message tiré
// au hasard, avec deux raretés. Certaines phrases dépendent de la séance
// (heure, nombre de séances du jour, durée). On retient les dernières
// phrases pour ne jamais retomber deux fois de suite sur la même.
const Words = (() => {
  'use strict';

  const KEY = 'respire.words';
  const REMEMBER = 6;

  // `when` (optional): a test on the session { hour, count, mins }.
  const COMMON = [
    'Mission accomplie. Capitaine.',
    'La mer est belle, et vous aussi.',
    'Voilà qui s’appelle prendre le large.',
    'Le calme, c’est vous qui venez de le fabriquer.',
    'Vent dans le dos pour la suite.',
    'Bien joué. Le cœur n’a pas de meilleure musique.',
    'Cap sur une belle journée.',
    'Ça, c’est de la respiration de marin.',
    'Un bon cœur, c’est un cœur qui a pris l’air.',
    'Les vagues applaudissent. Écoutez bien.',
    'Votre cœur vous remercie.',
    'Vous avez pris le temps. C’est classe.',
    'Gardez ce calme, il fait bien sur vous.',
    'Une petite traversée, et déjà tout va mieux.',
    'Le plus dur, c’était de commencer. Bravo.',
    'Les soucis sont restés sur la plage.',
    'Ça vous réussit, le grand large.',
    'Voilà. Le monde peut reprendre, vous êtes prêt.',
    'Et hop, le moral a pris de la hauteur.',
    'Du sel, du soleil, du souffle. Rien que du bon.',
    'Même les galets sont fiers de vous.',
    'Vos épaules viennent de baisser d’un cran.',
    { t: 'Belle façon de finir la journée. Bonne nuit, marin.', when: (s) => s.hour >= 19 || s.hour < 4 },
    { t: 'La journée commence à marée haute. Foncez.', when: (s) => s.hour >= 5 && s.hour < 11 },
    { t: 'Une pause au bord de l’eau en plein jour. Du grand art.', when: (s) => s.hour >= 11 && s.hour < 18 },
    { t: 'La première de la journée. Les autres suivront.', when: (s) => s.count === 1 },
    { t: 'Déjà la troisième ? Vous êtes un vrai loup de mer.', when: (s) => s.count >= 3 },
    { t: 'Quinze minutes de grand large. Respect.', when: (s) => s.mins >= 15 },
  ];

  const RARE = [
    'Quelque part, une baleine a respiré avec vous.',
    'Un dauphin vient de sauter, juste pour vous.',
    'Une mouette a trouvé votre séance très réussie.',
    'Le phare vient de vous faire un clin d’œil.',
    'Un pirate vous aurait offert son trésor. Gardez le vôtre : ce calme.',
    'La mer vous a gardé la meilleure vague.',
    'Même l’horizon a souri.',
    'Un crabe, au fond, lève sa pince à votre santé.',
    'Les poissons ont fait passer le mot : vous êtes quelqu’un de bien.',
    'La lune a remonté la marée rien que pour vous.',
    'Un secret : la mer respire à votre rythme.',
    'Une bouteille à la mer, pour vous : « Tout va bien se passer. »',
    'Une tortue passe, très lentement, et vous approuve.',
    'Le vent a dit à la voile : « Celui-là sait respirer. »',
    'Un hippocampe a fait un petit bond de joie.',
    'Le capitaine du phare vous salue bien bas.',
    'Une étoile de mer s’est mise à briller, par jalousie.',
    'Un banc de poissons vient de changer de cap pour vous suivre.',
    'La plage a gardé l’empreinte de vos soucis. La marée les efface.',
    'Une otarie vous a gardé la meilleure place au soleil.',
    'Un perroquet de pirate répète : « Bien joué ! Bien joué ! »',
    'Les sirènes ont fredonné pendant que vous soufflez.',
  ];

  const text = (e) => (typeof e === 'string' ? e : e.t);

  function remembered() {
    try {
      const list = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(list) ? list : [];
    } catch { return []; }
  }

  function remember(t) {
    try {
      localStorage.setItem(KEY, JSON.stringify([t, ...remembered()].slice(0, REMEMBER)));
    } catch { /* private mode: no memory, no harm */ }
  }

  // session: { hour, count, mins }. Returns { text, tier } with tier 0 common,
  // 1 rare. `force` (a tier) is for tests.
  function pick(session, force) {
    const r = Math.random();
    const tier = force ?? (r < 0.25 ? 1 : 0);
    const pool = [COMMON, RARE][tier]
      .filter((e) => typeof e === 'string' || e.when(session));
    const recent = remembered();
    // Contextual lines are likelier than the others, so they do show up.
    const fresh = pool.filter((e) => !recent.includes(text(e)));
    const list = fresh.length ? fresh : pool;
    const weighted = list.flatMap((e) => (typeof e === 'string' ? [e] : [e, e, e]));
    const chosen = text(weighted[Math.floor(Math.random() * weighted.length)]);
    remember(chosen);
    return { text: chosen, tier };
  }

  return { pick };
})();
