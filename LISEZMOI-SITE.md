# Le site valfx.fr

Ce dossier contient tout le site. Framer n'est plus utilisé, et il n'y a **rien à construire** : le dossier `site/` est exactement ce qui est en ligne.

## Où est quoi

| Dossier / fichier | Rôle |
|---|---|
| `site/` | **Le site lui-même** (655 fichiers), rangé comme ses adresses. Seul ce dossier est publié. |
| `api/` | Les deux petites fonctions Vercel de la boutique Etsy, affichée pendant l'intro. |
| `vercel.json` | Les réglages Vercel : pas de construction, dossier publié `site/`, règles des adresses. |
| `outils/` | L'aperçu local et les tests. Jamais en ligne. |
| `Ouvrir le site.command` | Double-clic : le site s'ouvre sur ton ordinateur. |
| `.gitignore` | Écarte de GitHub ce qui ne doit pas y aller : outils installés, fichiers macOS. |

### Dans `site/`

| Fichier / dossier | Adresse | Contenu |
|---|---|---|
| `index.html` | `/` | L'accueil, avec l'intro 3D |
| `about.html` | `/about` | À propos, écrite à la main (voir plus bas) |
| `contact.html` | `/contact` | Contact, écrite à la main (voir plus bas) |
| `404.html` | toute autre adresse | Page introuvable, écrite à la main |
| `work/portfolio.html` | `/work/portfolio` | Projets (la liste des projets), écrite à la main (voir plus bas) |
| `work/portfolio/rbleipzig.html` | `/work/portfolio/rbleipzig` | RB Leipzig |
| `work/portfolio/panamallstarz.html` | `/work/portfolio/panamallstarz` | Panam All Starz |
| `work/portfolio/grenoble.html` | `/work/portfolio/grenoble` | Grenoble Foot 38 |
| `work/portfolio/michoulego.html` | `/work/portfolio/michoulego` | Michou × Lego |
| `work/portfolio/palmsbet.html` | `/work/portfolio/palmsbet` | Palms Bet |
| `work/portfolio/matchdayvisuals.html` | `/work/portfolio/matchdayvisuals` | Matchday Visuals |
| `scripts/` | `/scripts/…` | Tous les scripts : intro 3D, menu, langues FR/EN (`lang.js`), booster, mur, carte, contact, pied de page… |
| `assets/`, `videos/`, `models/`, `logos/`, `players/` | | Les visuels, vidéos et modèles 3D des pages |
| `medias/` | | Les images et polices venues de Framer, en plusieurs tailles |
| `vendor/` | | Les librairies 3D (three.js) et le défilement fluide (Lenis) |
| `favicon.ico`, `robots.txt`, `sitemap.xml` | | Les fichiers habituels d'un site |

**Seuls les fichiers réellement affichés sont gardés.** Par exemple, la galerie Grenoble ne contient que les visuels que la page montre. Tout le reste a été rangé dans les archives : rien n'est supprimé (voir plus bas).

**Ajouter une page** : crée le fichier `.html` à l'endroit de son adresse. Par exemple, `site/work/portfolio/nouveau.html` sera affiché à l'adresse `/work/portfolio/nouveau`.

**Pages écrites à la main et pages Framer.** Les pages projets, Contact, À propos, Projets et 404 sont écrites à la main. Pour les pages projets, Contact et 404, tout ce qu'elles montrent est dans leur fichier `.html`, ce qui les rend faciles à modifier. Les pages À propos et Projets donnent seulement la place, et des scripts construisent ce qu'on voit (voir plus bas).

Seule la page d'accueil (`index.html`) vient encore de l'export Framer. Elle contient beaucoup d'anciens blocs cachés, et ce qu'elle montre est construit par les scripts. Elle sera réécrite à son tour, sans changement visible. Chaque ancienne version va dans les archives (`pages-framer/`).

**Modifier un texte de la page Contact** : dans `contact.html`, le texte anglais est entre les balises. La version française est dans `data-fr="…"`, juste à côté. Pour le texte gris d'un champ vide, l'anglais est dans `placeholder="…"` et le français dans `data-fr-ph="…"`.

**La page À propos** (`about.html`) ne contient presque rien : elle donne seulement la place (`#va-root`), et ce sont deux scripts qui construisent ce qu'on voit. Pour modifier un texte :
- la carte du parcours, ses étapes (Angoulême, Bordeaux, Paris, Grenoble) et la liste des pays du globe sont dans `scripts/about.js`, en haut du fichier (`STOPS` et `COUNTRIES`) ;
- les trois offres (« Three offers, one standard ») sont dans `scripts/tail.js`, dans `makeServices`, en anglais puis en français ;
- les autres petites traductions passent par `lang.js`.
La page reste noire tant que la carte n'est pas prête, puis elle apparaît d'un coup (au plus tard après 6 secondes).

**La page Projets** (`work/portfolio.html`) contient seulement la bande blanche du haut (sous la barre du menu), la place `#vp-root` et une liste cachée, `#vp-list`. Tout le reste est construit par deux scripts :
- `scripts/portfolio.js` fait le grand titre « PROJECTS », le texte de présentation (dans `buildOpening`) et « The Collection » ;
- `scripts/booster.js` dessine les cartes de la collection. Chaque projet y est décrit dans `PROJ`, en haut du fichier : son nom, ses couleurs, son image et sa page.
La liste cachée `#vp-list` donne l'adresse de la page des projets qui n'ont pas de `page` dans `PROJ` (RB Leipzig, Panam All Starz, Palms Bet, Matchday). Pour ajouter un projet, le plus simple est de lui donner un `page` dans `PROJ`.
Après un clic sur une carte, la flèche retour du navigateur ramène la page Projets à l'endroit où on l'avait quittée.

**La page 404** (`404.html`) reste en anglais dans les deux langues, comme avant ; seuls la barre du haut et le pied de page changent de langue. Ses textes (« 404 Error », « Back To Home », « #404 », « © 2026 ») sont directement dans le fichier, et sa photo dans la balise `<img>`. Sur téléphone, le titre devient « 404 » et l'année est cachée. Tous ses chemins commencent par `/`, parce qu'elle peut s'afficher à n'importe quelle profondeur d'adresse.

Les messages qui apparaissent après un clic (« Copied ✓ », les erreurs, « Sending… ») sont traduits dans `scripts/lang.js`. La mise en forme est dans la balise `<style>` en haut de la page.

## Voir le site sur ton ordinateur

**Double-clique sur `Ouvrir le site.command`** : le site s'ouvre dans ton navigateur, à l'adresse http://localhost:8790. Laisse la fenêtre du Terminal ouverte tant que tu regardes le site ; la fermer l'arrête.

**Ne double-clique pas sur les fichiers `.html`** : ouverts directement, ils s'affichent vides, car leurs scripts, images et modèles 3D ne se chargent qu'à travers ce petit serveur.

Ou, dans le Terminal, depuis ce dossier :

```bash
node outils/apercu.js
```

Il suit les mêmes règles d'adresses que Vercel. Si tu modifies un fichier, recharge simplement la page.

## Mettre en ligne (GitHub + Vercel)

Le dépôt est https://github.com/Valfx06/vals. Chaque envoi sur GitHub remet le site Vercel à jour tout seul, en quelques secondes : il n'y a rien à construire.

Sur Vercel, **ne change aucun réglage** : tout est dans `vercel.json`.
- **Framework** : Other.
- **Installation et construction** : aucune.
- **Dossier publié** : `site`.

**Mémoire des navigateurs** : les pages et les scripts sont revérifiés à chaque visite, donc une modification se voit tout de suite. Les images, vidéos, modèles 3D et logos (`assets`, `videos`, `models`, `logos`, `players`, `medias`, `vendor`) sont gardés 24 heures par les navigateurs, pour aller plus vite. Si tu remplaces l'un de ces fichiers en gardant son nom, un visiteur déjà passé peut voir l'ancien pendant 24 heures. Pour un changement visible tout de suite, donne un nouveau nom au fichier, et change aussi ce nom dans la page qui l'affiche.

**Pour valfx.fr** : va dans *Settings → Domains* et suis les instructions de Vercel pour le DNS. Ne le fais que quand tu es prêt : aujourd'hui, valfx.fr pointe encore sur Cloudflare, avec l'ancienne version du site.

## Tester

Les tests ont besoin des outils installés dans `outils/` (une seule fois) :

```bash
cd outils && npm install
```

Ensuite, avec l'aperçu lancé, depuis le dossier `outils` :

```bash
node tests/navigation.js http://localhost:8790
```
Parcourt toutes les pages, puis liste les erreurs et les fichiers manquants. Ajoute `393` à la fin pour le format téléphone.

```bash
node tests/fluidite.js http://localhost:8790/ 1440
```
Mesure le poids de la page et sa fluidité.

```bash
A=https://vals-tawny-pi.vercel.app B=http://localhost:8790 node tests/comparaison.js
```
Compare deux versions du site, image par image, sur ordinateur, tablette et téléphone. Les images des différences sont rangées dans `outils/tests/comparaison.nosync/`.

## À savoir

- **Téléphones et tablettes** : sur un écran tactile, les scènes 3D (le booster et la planète) préparent leurs images à la taille que l'écran peut afficher, puis les libèrent dès qu'elles sont chargées. Le rendu est le même, mais la page utilise environ quatre fois moins de mémoire. C'est ce qui évite le message de Safari « Un problème récurrent est survenu ». Sur ordinateur, rien ne change.
- **L'intro 3D** n'a plus d'écran de chargement avec le logo. Elle demande ses fichiers dès l'arrivée (scripts 3D et bureau `models/desk.glb`) et attend sa scène jusqu'à 12 secondes, sur fond noir, avec le bouton « Skip intro ». Si la scène n'est pas prête à temps, le visiteur arrive directement sur l'accueil.
- **Les `?v=20261210` après certains scripts** (`booster.js`, `intro.js`, `nav.js`, `site3d.js`, `tail.js`) obligent les navigateurs à prendre la nouvelle version. L'ancienne mise en ligne leur disait de garder les scripts 24 heures, et un navigateur qui l'avait visitée mélangeait les nouvelles pages avec les anciens scripts : le site paraissait vide. Désormais, les scripts sont revérifiés à chaque visite. Tu n'as donc pas besoin de changer ce numéro quand tu modifies un script.
- **Les adresses `/vendor/npm/…`** de l'ancienne version renvoient vers `/vendor/three/…` et `/vendor/lenis.min.js` (règles dans `vercel.json`). C'est un simple filet de sécurité pour un vieil onglet resté ouvert.
- **Les archives** sont à côté de ce dossier, dans `../_archives-site-valfx/` : les fichiers que le site n'utilise pas, les JPEG d'origine (avant allègement) et les anciens outils Cloudflare. Elles ne vont jamais sur GitHub. Leur fichier `LISEZMOI.md` explique leur contenu.
- **Les dossiers en `.nosync`** ne sont pas envoyés sur iCloud, c'est volontaire. Si `outils/node_modules.nosync` disparaît, réinstalle les outils avec `cd outils && npm install`.
- **Le formulaire de contact** passe par Web3Forms. La boutique Etsy est lue depuis son flux public, par les fonctions du dossier `api/`.
- **La police sur les pages principales** est déclarée avec une seule graisse, comme le faisait Framer : tous les textes y sont dessinés avec la même épaisseur. Sur les pages projets, en revanche, chaque graisse est la vraie. Les pages Contact, À propos, Projets et 404 réécrites gardent la règle Framer pour ne rien changer à l'écran.
- **Le cadre `#main{overflow:clip}`** des pages réécrites coupe le biseau animé du pied de page (`nav.js`). Sans lui, la page s'allonge de 350 à 530 px en haut de page, et cet espace disparaît en arrivant en bas.
- **`scripts/logo-noir.js`** met en noir le logo d'un client (sur la fiche de la carte, page À propos). Elle sert aussi aux cartes de la page Projets. C'est la même fonction que dans `site3d.js`, qui la garde pour l'accueil. Quand l'accueil sera réécrit, il pourra utiliser ce fichier, et la copie de `site3d.js` pourra partir.
- **`scripts/contact.js`** ne sert plus qu'à l'ancienne page Contact Framer, au cas où un navigateur l'aurait encore en mémoire. On pourra le ranger dans les archives quand toutes les pages seront réécrites.
