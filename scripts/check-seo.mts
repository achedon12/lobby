import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { GAMES, isPlayable } from '../src/data/games';

// Contrôle de l'export, après `npm run build`. Ce que le référencement ne
// pardonne pas, vérifié sur les fichiers RÉELLEMENT servis — pas sur le code
// qui les produit :
//   - chaque page porte une canonique, présente dans le plan du site, et les
//     cinq alternatives hreflang (4 langues + x-default) ;
//   - aucun <title> ni aucune description n'est partagé entre deux pages ;
//   - chaque bloc JSON-LD est du JSON valide ;
//   - aucun jeu `soon` n'est lié ni déclaré dans les données structurées.
const OUT = join(import.meta.dirname, '..', 'out');
const errors: string[] = [];

async function pages(dir: string): Promise<string[]> {
    const entries = await readdir(dir, { withFileTypes: true });
    const found: string[] = [];
    for (const entry of entries) {
        const full = join(dir, entry.name);
        if (entry.isDirectory() && entry.name !== '_next') found.push(...(await pages(full)));
        else if (entry.name === 'index.html') found.push(full);
    }
    return found;
}

const sitemap = await readFile(join(OUT, 'sitemap.xml'), 'utf8');
const locs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const titles = new Map<string, string>();
const descriptions = new Map<string, string>();
const soon = GAMES.filter((game) => !isPlayable(game));

const files = await pages(OUT);
for (const file of files) {
    const name = `/${relative(OUT, file)}`;
    const html = await readFile(file, 'utf8');

    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (!canonical) errors.push(`${name} : canonique manquante`);
    else if (!locs.has(canonical)) errors.push(`${name} : ${canonical} absente du plan du site`);

    const alternates = html.match(/<link rel="alternate" hrefLang="/g)?.length ?? 0;
    if (alternates !== 5) errors.push(`${name} : ${alternates} alternatives au lieu de 5`);

    if (/<meta name="robots" content="[^"]*noindex/.test(html)) errors.push(`${name} : noindex`);

    for (const [tag, seen] of [
        [html.match(/<title>([^<]*)<\/title>/)?.[1], titles],
        [html.match(/<meta name="description" content="([^"]*)"/)?.[1], descriptions],
    ] as const) {
        if (!tag) errors.push(`${name} : <title> ou description manquant`);
        else if (seen.has(tag)) errors.push(`${name} : même texte que ${seen.get(tag)} — « ${tag} »`);
        else seen.set(tag, name);
    }

    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
    if (blocks.length === 0) errors.push(`${name} : aucun JSON-LD`);
    for (const [, json] of blocks) {
        try {
            JSON.parse(json);
        } catch (error) {
            errors.push(`${name} : JSON-LD invalide (${(error as Error).message})`);
        }
        for (const game of soon) {
            if (json.includes(game.url)) errors.push(`${name} : ${game.id} (soon) déclaré en JSON-LD`);
        }
    }

    for (const game of soon) {
        if (html.includes(`href="${game.url}`)) errors.push(`${name} : lien mort vers ${game.url}`);
    }
}

if (files.length !== locs.size) {
    errors.push(`${files.length} pages exportées pour ${locs.size} URL dans le plan du site`);
}

if (errors.length > 0) {
    console.error(errors.join('\n'));
    process.exit(1);
}
console.log(`Référencement conforme : ${files.length} pages, ${locs.size} URL dans le plan du site.`);
