import { ArrowUpRight } from 'lucide-react';
import { gameHost, isPlayable, type Game } from '@/data/games';
import type { Dictionary } from '@/i18n';
import { GameArt } from './GameArt';

const STATUS_STYLE = {
    beta: 'text-[var(--card-accent)] bg-[var(--card-accent-soft)]',
    soon: 'text-fg-muted bg-bg-sunken',
} as const;

export function GameCard({
    game,
    dictionary,
    tilt,
}: {
    game: Game;
    dictionary: Dictionary;
    /** Inclinaison au repos, en degrés. Alternée par la vue, jamais tirée au sort. */
    tilt: number;
}) {
    const copy = dictionary.games.items[game.id];
    const host = gameHost(game);
    const destinationId = `destination-${game.id}`;
    // Un jeu `soon` n'a pas encore d'adresse qui réponde : un lien vers lui
    // serait un lien mort, pour le visiteur comme pour un robot. La tuile
    // reste, sans lien, sans domaine, avec son étiquette « Bientôt ».
    const playable = isPlayable(game);

    // Un jeu en ligne ne porte AUCUN badge : c'est le cas normal, et l'annoncer
    // sur chaque tuile ne fait qu'ajouter du bruit. Seule une exception mérite
    // une étiquette.
    const exception =
        game.status === 'live'
            ? null
            : { label: game.status === 'beta' ? dictionary.games.statusBeta : dictionary.games.statusSoon, style: STATUS_STYLE[game.status] };

    return (
        <article
            data-accent={game.accent}
            style={{ '--tilt': `${tilt}deg` } as React.CSSProperties}
            className={`tile${playable ? '' : ' tile-soon'} group relative flex w-full flex-col overflow-hidden rounded-2xl border-2 border-border-strong bg-bg-elevated shadow-[var(--shadow-card)] ${playable ? 'hover:shadow-[var(--shadow-card-hover)]' : ''}`}
        >
            <div className="relative aspect-[5/3] overflow-hidden bg-[#0c0918]">
                <div className="tile-art size-full">
                    <GameArt game={game.id} />
                </div>
                {exception && (
                    <span
                        className={`absolute top-2.5 right-2.5 z-[2] rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold ${exception.style}`}
                    >
                        {exception.label}
                    </span>
                )}
            </div>

            {/* Filet à la couleur du jeu entre l'image et le texte : il relie
                les deux moitiés de la tuile, que la vignette sombre et le
                panneau clair sépareraient sinon nettement. */}
            <span aria-hidden="true" className="h-1 w-full bg-[var(--card-accent)]" />

            {/* Le nom, une ligne de catégorie, la destination. La description
                complète vit dans le JSON-LD : elle sert aux moteurs, pas au
                visiteur, qui a déjà l'illustration sous les yeux. */}
            <div className="flex flex-col gap-1 bg-[var(--card-accent-soft)]/40 px-4 py-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="text-lg leading-tight font-semibold">
                        {playable ? (
                            <a
                                href={game.url}
                                aria-describedby={destinationId}
                                className="card-link text-fg no-underline outline-none group-hover:text-[var(--card-accent)]"
                            >
                                {copy.name}
                            </a>
                        ) : (
                            copy.name
                        )}
                    </h3>
                    {/* La seule action de la page emmène ailleurs, et rien ne
                        le disait. Le domaine l'annonce — une information, pas
                        un avertissement : il reste discret.

                        Rattaché en `aria-describedby` et non ajouté au nom
                        accessible : un lecteur d'écran annonce « Push Your
                        Luck, pushyourluck.net », et le nom continue de
                        correspondre au texte affiché.

                        ⚠️ PAS d'opacité. `text-fg-muted/80` avait été choisi
                        pour l'atténuer, et faisait tomber le contraste sous
                        4,5:1 sur le panneau teinté — Lighthouse l'a signalé.
                        La discrétion vient de la taille, pas d'un texte
                        délavé. */}
                    {playable && (
                        <span
                            id={destinationId}
                            className="inline-flex items-center gap-0.5 text-[0.7rem] text-fg-muted"
                        >
                            {host}
                            <ArrowUpRight aria-hidden="true" className="size-3" />
                        </span>
                    )}
                </div>

                {/* Trois repères FACTUELS, les mêmes axes d'un jeu à l'autre —
                    seul ou à plusieurs, à quel rythme, avec ou sans compte.
                    Une catégorie (« jeu de cartes solo ») décrit ; elle ne
                    départage pas. Ils remplacent cette catégorie plutôt que de
                    s'y ajouter : la tuile garde exactement sa hauteur. */}
                <ul // Pas de `tracking-wide` : l'interlettrage coûtait une
                    // dizaine de pixels sur la ligne, assez pour casser
                    // « Multijugador · Tiempo real · Con cuenta » à 320 px.
                    className="flex flex-wrap items-center gap-x-1.5 text-[0.7rem] font-bold text-fg-muted uppercase">
                    {copy.facts.map((fact, index) => (
                        <li key={fact} className="flex items-center gap-1.5">
                            {fact}
                            {/* Le séparateur suit le repère au lieu de le
                                précéder : placé avant, il se retrouvait seul en
                                tête de ligne au retour à la ligne à 320 px. */}
                            {index < copy.facts.length - 1 && (
                                <span aria-hidden="true" className="text-border-strong">
                                    ·
                                </span>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </article>
    );
}
