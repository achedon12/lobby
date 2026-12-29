import type { GameKey } from '@/i18n';

export type GameStatus = 'live' | 'beta' | 'soon';

// Clé d'accent, pas une couleur : la valeur vit dans `globals.css`, où elle a
// une variante par thème. Un code hexadécimal posé ici serait juste dans un
// seul des trois états.
export type GameAccent = 'gold' | 'crimson' | 'azure' | 'violet' | 'phosphor';

// Clé d'icône, pas un composant : ce module est de la donnée pure et doit
// pouvoir être importé par le sitemap ou un script Node, qui ne savent rien de
// React. La correspondance se fait dans `components/GameIcon.tsx`.
export type GameIconKey = 'spade' | 'moon' | 'compass' | 'frame' | 'scan';

export type Game = {
    /** Doit exister dans `games.items` des dictionnaires : le type le garantit. */
    id: GameKey;
    url: string;
    status: GameStatus;
    accent: GameAccent;
    icon: GameIconKey;
    /** Sert au `datePublished` du JSON-LD. */
    year: number;
    /**
     * Les langues dans lesquelles le JEU se joue — pas celles de ce panneau.
     * C'est le `inLanguage` de son `VideoGame` : annoncer un jeu en allemand
     * sur la page allemande alors qu'il n'existe qu'en français serait faux.
     */
    languages: readonly string[];
};

// L'ORDRE de ce tableau est celui de la page. Le plus récent d'abord serait
// arbitraire : ce sont les jeux jouables qui ouvrent, puisque ce sont eux qui
// ont une chance de retenir un visiteur venu d'un moteur de recherche. Les
// jeux à venir ferment la liste.
export const GAMES: readonly Game[] = [
    {
        id: 'azimut',
        url: 'https://azimut.page',
        status: 'live',
        accent: 'azure',
        icon: 'compass',
        year: 2026,
        languages: ['fr', 'en', 'es', 'de'],
    },
    {
        id: 'push-your-luck',
        url: 'https://pushyourluck.net',
        status: 'live',
        accent: 'gold',
        icon: 'spade',
        year: 2026,
        languages: ['fr', 'en'],
    },
    {
        id: 'loups-garous',
        url: 'https://loupsgarous.net',
        status: 'live',
        accent: 'crimson',
        icon: 'moon',
        year: 2025,
        languages: ['fr'],
    },
    // ⚠️ `soon` : ces deux domaines ne sont PAS déployés — aucun enregistrement
    // DNS au 29 décembre 2026. Leur tuile reste visible, sans lien, et ils
    // sont exclus du compteur, du JSON-LD et des liens de la page 404. Les
    // repasser en `live` le jour où leur adresse répond 200.
    {
        id: 'reflow',
        url: 'https://reflow.leoderoin.fr',
        status: 'soon',
        accent: 'violet',
        icon: 'frame',
        year: 2026,
        languages: ['fr', 'en', 'es', 'de'],
    },
    {
        id: 'anguille',
        url: 'https://anguille.page',
        status: 'soon',
        accent: 'phosphor',
        icon: 'scan',
        year: 2026,
        languages: ['fr', 'en', 'es', 'de'],
    },
];

/**
 * Les jeux qu'on peut réellement ouvrir. Un jeu `soon` n'a pas d'adresse qui
 * réponde : il ne doit apparaître ni comme lien, ni dans les données
 * structurées, ni dans le compteur.
 */
export function isPlayable(game: Game): boolean {
    return game.status !== 'soon';
}

export const PLAYABLE_GAMES = GAMES.filter(isPlayable);

export const LIVE_GAMES_COUNT = GAMES.filter((game) => game.status === 'live').length;

/**
 * Le domaine de destination, sans `www.`. Dérivé de `url` plutôt que saisi à
 * côté : deux champs à tenir d'accord finissent toujours par diverger, et
 * c'est l'affichage qui mentirait sur la destination réelle du lien.
 */
export function gameHost(game: Game): string {
    return new URL(game.url).hostname.replace(/^www\./, '');
}
