# Le site valfx.fr

Tout le site est dans ce dossier, rangé **exactement comme ses adresses**. Framer n'est plus utilisé.

## Où est quoi

| Fichier / dossier | Adresse sur le site | Contenu |
|---|---|---|
| `index.html` | `/` | L'accueil |
| `about.html` | `/about` | À propos |
| `contact.html` | `/contact` | Contact |
| `404.html` | toute autre adresse | Page introuvable |
| `work/portfolio.html` | `/work/portfolio` | La liste des projets |
| `work/portfolio/rbleipzig.html` | `/work/portfolio/rbleipzig` | Les 6 pages projets ; ici, RB Leipzig |
| `work/portfolio/panamallstarz.html` | `/work/portfolio/panamallstarz` | Panam All Starz |
| `work/portfolio/grenoble.html` | `/work/portfolio/grenoble` | Grenoble Foot 38 |
| `work/portfolio/michoulego.html` | `/work/portfolio/michoulego` | Michou × Lego |
| `work/portfolio/palmsbet.html` | `/work/portfolio/palmsbet` | Palms Bet |
| `work/portfolio/matchdayvisuals.html` | `/work/portfolio/matchdayvisuals` | Matchday Visuals |
| `scripts/` | `/scripts/…` | Tous les scripts : intro 3D, menu, langues FR/EN (`lang.js`), booster, mur, carte, contact, pied de page… |
| `assets/`, `videos/`, `models/`, `logos/`, `players/` | | Images, vidéos, modèles 3D |
| `medias/` | | Images et polices récupérées de Framer, en plusieurs tailles |
| `favicon.ico`, `robots.txt`, `sitemap.xml` | | Fichiers du site |
| `vercel.json`, `api/`, `package.json`, `.gitignore` | | Réglages pour GitHub et Vercel |
| `_site/` | jamais en ligne | Les outils : aperçu local, mise en ligne, tests |
| `_archives/` | jamais en ligne | Ce qui ne sert plus. Rien n'a été supprimé : voir `_archives/LISEZMOI.md`. |

**Ajouter une page** : il suffit de créer le fichier `.html` à l'endroit de son adresse. Par exemple, `work/portfolio/nouveau.html` sera affiché à l'adresse `/work/portfolio/nouveau`.

## Voir le site sur ton ordinateur

**Double-clique sur `Ouvrir le site.command`** : le site s'ouvre dans ton navigateur, à l'adresse http://localhost:8790. Laisse la fenêtre du Terminal ouverte tant que tu regardes le site ; la fermer l'arrête.

**Ne double-clique pas sur les fichiers `.html`** : ouverts directement, ils s'affichent vides, car leurs scripts, images et modèles 3D ne se chargent qu'à travers ce petit serveur.

Ou, dans le Terminal, depuis ce dossier :

```bash
node _site/serve.js
```

Ouvre ensuite http://localhost:8790. Si tu modifies un fichier, recharge simplement la page.

## Mettre en ligne avec GitHub + Vercel

Le dossier est prêt : envoie-le **entier** sur ton dépôt GitHub. Le fichier `.gitignore` écarte tout seul ce qui ne doit pas partir : les outils installés, les copies construites, `_archives/` et les fichiers macOS.

Ensuite, sur Vercel :
1. **Add New → Project**, puis choisis le dépôt.
2. **Ne change aucun réglage** : tout est déjà dans `vercel.json`. Framework : Other ; construction : `npm run build` ; dossier publié : `_site/sortie.nosync/public`.
3. **Deploy.** La construction dure quelques minutes. Elle allège les images, met les librairies 3D sur le site et ajoute l'écran de chargement noir.
4. **Pour valfx.fr** : *Settings → Domains*, puis suis les instructions de Vercel pour le DNS. Ne le fais que quand tu es prêt : aujourd'hui, valfx.fr pointe sur Cloudflare.

Ensuite, chaque envoi sur GitHub remet le site à jour tout seul.

Fichiers propres à Vercel :
- `vercel.json` : les règles des adresses ;
- `api/etsy.js` et `api/etsy-img.js` : la boutique Etsy de l'intro ;
- `package.json` : l'outil qui allège les images.

**Pour tester la version Vercel sur ton ordinateur avant d'envoyer** :

```bash
npm run build
```

puis :

```bash
node _site/tests/vercel-local.js
```

et ouvre http://localhost:8796.

## Mettre en ligne sur Cloudflare Pages (l'hébergement actuel)

1. **D'abord sur l'adresse de test**, https://test.valfx.pages.dev :

```bash
node _site/build.js --branch test
```

2. **Puis sur valfx.fr** :

```bash
node _site/build.js --deploy
```

La construction prend environ 1 minute. Elle ne modifie jamais tes fichiers : elle travaille sur une copie, dans `_site/sortie.nosync/`.

Cette copie est optimisée automatiquement :
- les JPEG sont allégés, sans perte visible ;
- les librairies 3D sont copiées sur le site ;
- l'écran noir VAL FX s'affiche pendant le chargement de la première page de la visite ;
- les vidéos de plus de 25 Mo sont découpées en morceaux.

Après une mise en ligne, si une ancienne version s'affiche encore, va dans le tableau de bord Cloudflare : *valfx.fr → Caching → Configuration → Purge Everything*.

## Tester

```bash
node _site/tests/navigation.js http://localhost:8790
```
Parcourt toutes les pages et liste les erreurs et les fichiers manquants.

```bash
node _site/tests/fluidite.js http://localhost:8790/ 1440
```
Mesure le poids de la page et sa fluidité.

```bash
A=https://valfx.fr B=http://localhost:8790 node _site/tests/comparaison.js
```
Compare deux versions du site, image par image.

## À savoir

- **Les dossiers en `.nosync`** ne sont pas envoyés sur iCloud, c'est volontaire. Si `_site/node_modules.nosync` disparaît, réinstalle les outils avec :

```bash
cd _site && npm install
```

- **Le formulaire de contact** passe par Web3Forms. La boutique Etsy est lue depuis son flux public.
