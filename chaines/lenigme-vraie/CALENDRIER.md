# Calendrier de publication — L'Énigme Vraie

Une vidéo par jour à **19 h (heure de Paris)**, programmée dans TikTok Studio (navigateur, compte de la chaîne).
À partir du n°13, les épisodes sont en « dessin animé 3D » (calque `scene3d`).
Le n°11 n'a pas pu sortir le sam. 05/12 (rien n'était programmé) : tout le calendrier est décalé d'un jour.
Pour le 12, publier `12_toungouska` (version 2D gardée), pas `12_toungouska_3d`.

| N° | Sujet | Date de sortie | Durée | Fichier | État |
|---|---|---|---|---|---|
| 01–10 | Mary Celeste → Yamaguchi (ancien pipeline) | 25/11 → 04/12 | — | — | programmés |
| 11 | L'Homme au masque de fer | **dim. 06/12/2026, 19 h** | 70,1 s | `sortie/11_masque-de-fer/11_masque-de-fer.mp4` | à programmer |
| 12 | L'explosion de la Toungouska | **lun. 07/12/2026, 19 h** | 64,6 s | `sortie/12_toungouska/12_toungouska.mp4` | à programmer |
| 13 | Le lac Nyos (3D) | **mar. 08/12/2026, 19 h** | 62,5 s | `sortie/13_lac-nyos/13_lac-nyos.mp4` | à programmer |
| 14 | La guerre des émeus (3D) | **mer. 09/12/2026, 19 h** | 61 s | `sortie/14_guerre-des-emeus/14_guerre-des-emeus.mp4` | à programmer |
| 15 | La colonie perdue de Roanoke (3D) | **jeu. 10/12/2026, 19 h** | 64,5 s | `sortie/15_roanoke/15_roanoke.mp4` | à programmer |
| 16 | La vague de mélasse de Boston (3D) | **ven. 11/12/2026, 19 h** | 61,2 s | `sortie/16_melasse-boston/16_melasse-boston.mp4` | à programmer |
| 17 | Wojtek, l'ours soldat (3D) | **sam. 12/12/2026, 19 h** | 63,6 s | `sortie/17_wojtek/17_wojtek.mp4` | à programmer |
| 18 | Le Vol 19 et le triangle des Bermudes (3D) | **dim. 13/12/2026, 19 h** | 63,7 s | `sortie/18_vol-19/18_vol-19.mp4` | à programmer |
| 19 | Phineas Gage, la barre dans le crâne (3D) | **lun. 14/12/2026, 19 h** | 62,5 s | `sortie/19_phineas-gage/19_phineas-gage.mp4` | à programmer |

Les `.mp4` ne sont pas versionnés (régénérables : `npm run episode -- <id>` puis le rendu, voir `README.md`).
Pour un envoi depuis Chrome, chaque dossier a aussi une version légère `<id>_web.mp4` (720p).

## Pour chaque vidéo, dans TikTok Studio

1. Importer le `.mp4` (1080×1920) ; couverture : « Modifier la couverture » → importer `couverture.jpg` du dossier de
   l'épisode (envoyée à l'utilisateur sous le nom `<épisode>_couverture.jpg`).
2. Description + hashtags : bloc « Description » de `sortie/<épisode>/fiche.md`.
3. **Plus d'options → activer « Contenu généré par l'IA »** (obligatoire : voix et images générées).
4. Visibilité publique, commentaires autorisés.
5. **Programmer** → date et heure du tableau → vérifier dans la liste des publications.
6. Le jour J, après 19 h : poster le bloc « Commentaire à épingler » de la fiche, puis l'**épingler**
   (impossible avant la publication).

TikTok n'accepte la programmation qu'environ 10 jours à l'avance : programmer les épisodes suivants au fil de l'eau.
La programmation exige le navigateur connecté du PC de l'utilisateur. Au 06/12, le dossier `BUSINESS TIKTOK` est bien
dans la liste Remote Control mais le PC ne le propose pas aux sessions cloud (« not_available ») : programmer depuis une
session Claude sur le PC (les fiches et couvertures sont lisibles sur GitHub, dépôt public, branche `main`).
