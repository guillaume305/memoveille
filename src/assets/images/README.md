# Images de l’accueil

Le composant `Photo` (`src/components/ui/photo/Photo.astro`) cherche ici un fichier nommé d’après sa prop `name` (`.png`, `.jpg`, `.webp` ou `.avif`). Les 22 images ont été exportées de Figma le 28 novembre 2026 (l’avatar de Julie est un recadrage de `residence-preposee`). Si un fichier manque, un aplat neutre occupe sa place : la mise en page et le build restent valides.

Pour remplacer une image, déposez-la ici sous le même nom, puis relancez `npm run build`. Astro génère lui-même les tailles et le WebP.

## Photos (format JPG, 2× la taille affichée)

| Nom                  | Utilisée dans                                          |
| -------------------- | ------------------------------------------------------ |
| `pilulier-mains`     | Piliers, Phrase à vignettes, Fonctionnement, Quotidien |
| `aidante-cellulaire` | Piliers, Quotidien                                     |
| `repas-mere-fils`    | Phrase à vignettes, Bande photo, Quotidien             |
| `residence-preposee` | Quotidien                                              |
| `homme-cellulaire`   | Phrase à vignettes, Quotidien, Pour qui                |
| `avatar-julie`       | Quotidien (carte de Julie)                             |

## Objets détourés (PNG transparent), section Défilement

Cadre statique caché `12:663` :

| Nom                       | Nœud Figma |
| ------------------------- | ---------- |
| `objet-pilulier`          | `12:664`   |
| `objet-pots-pilules`      | `12:666`   |
| `objet-recu-pharmacie`    | `12:668`   |
| `objet-cellulaire`        | `12:670`   |
| `objet-dossier-medical`   | `12:672`   |
| `objet-enveloppe`         | `12:674`   |
| `objet-carte-rendez-vous` | `12:676`   |
| `objet-plaquette`         | `12:772`   |

## Icônes 3D (PNG transparent)

Jeu de composants « Icône 3D » (`20:16`) : `icone-pilulier`, `icone-telephone`, `icone-tasse`, `icone-cellulaire`, `icone-calendrier`, `icone-post-it`, `icone-maison`, `icone-horloge`.
