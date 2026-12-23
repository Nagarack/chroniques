# Campagnes de test — guide de l’organisateur

Trois petites campagnes pour faire essayer Chroniques à **4 joueurs débutants, à distance**. Chacune dure **2 heures au plus**. Les joueurs **n’importent rien** : vous installez les campagnes une fois, puis vous leur envoyez un lien d’invitation. Leur fiche est déjà remplie.

> **Depuis la 5.23, tout ce guide est dans l’application** : menu Préparation → **Tests avec des joueurs** (MJ seulement). On y installe la campagne d’un clic, sans arrêter le serveur, on y invite le MJ qui mènera la partie, et on y copie la page des joueurs. Ce fichier reste comme copie de secours.

Ce guide contient les solutions. Ne le transmettez pas aux joueurs : envoyez-leur `GUIDE_JOUEUR.md`.

## Les trois tests

| Test | Durée | Niveau | Ce que les joueurs découvrent |
|---|---|---|---|
| **1 — Le Coffre du capitaine** | 1 h 30 | 1 | Lire sa fiche, faire un test (d20 + bonus), premier combat (initiative, PV), énigme dans un document, coffre sur la carte, partage de l’or, bestiaire du groupe |
| **2 — Une nuit au relais du Gué-Noir** | 2 h | 2 | Enquête : PNJ du carnet et relations, indices, documents, chuchotements, horloge, temps du monde, vote, combat facultatif |
| **3 — La Mine des Échos** | 2 h | 3 | Exploration : voyage et rations, ordre de marche, obscurité et torches, brouillard qui se lève tout seul, piège, repos court, sorts et concentration, négociation, monstres ajustés, graphiques de la séance |

Faites-les dans l’ordre si vous avez le même groupe : chaque test réutilise ce que le précédent a appris. Les quatre héros sont les mêmes d’un test à l’autre, un niveau plus haut à chaque fois :

- **Garance Lamevive**, humaine, guerrière : la plus simple à jouer, idéale pour le joueur le plus timide.
- **Frère Aubin**, nain, clerc : soigne et bénit. Voit dans le noir.
- **Pip Sautebranche**, halfeline, roublarde : discrète et rapide ; ouvre les serrures.
- **Isaure Valcendre**, elfe, magicienne : beaucoup de sorts, peu de PV. Voit dans le noir.

Chacun a un **objectif personnel** (onglet Historique de la fiche). Celui de Pip est secret : seuls son joueur et vous le voyez.

## Installer les campagnes (une seule fois)

**Le plus simple** : onglet Tests de l’application, bouton « Installer » sur la carte du test. **Autre voie**, depuis le serveur :

1. **Fermez la fenêtre de Chroniques** (le script refuse de tourner si Chroniques est démarré).
2. Double-cliquez sur **`CREER_CAMPAGNES_TEST.bat`**. Il fait d’abord une copie de sécurité de la base dans `backups/`, puis installe les trois campagnes à votre nom.
3. Redémarrez Chroniques (`DEMARRER_CHRONIQUES.bat`).

Relancer le script ne crée pas de doublon : une campagne qui existe déjà est ignorée. Pour rejouer un test avec un autre groupe, installez une copie neuve depuis une invite de commandes ouverte dans le dossier de Chroniques :

```
CREER_CAMPAGNES_TEST.bat --suffixe "groupe B"
```

Ajoutez `--only t2` pour n’installer que le test 2. Limite : 12 campagnes par MJ.

## Le jour du test

**Accès à distance.** Vos joueurs se connectent depuis chez eux : il faut l’adresse HTTPS publique (`CONFIGURER_URL_HTTPS.bat`, tunnel Cloudflare). Vérifiez-la depuis un téléphone **en 4G, Wi-Fi coupé**, avant d’envoyer les liens.

**Appel vocal.** Chroniques ne transporte pas la voix : choisissez un outil d’appel (Discord, visio…) et donnez le lien avec l’invitation.

**Invitations** (le jour même : un lien est valable **24 heures** et **une seule fois**) :

1. Ouvrez **Mes campagnes**, passez sur la campagne du jour.
2. Même page, **Invitations des joueurs** : choisissez un personnage, puis **Inviter ce joueur**.
3. Copiez le lien (ou le QR code) et envoyez-le au joueur. Recommencez pour les trois autres.

Un lien perdu ou expiré ? Créez-en un autre ; l’ancien peut être révoqué plus bas sur la même page.

**Vos écrans.** Gardez deux fenêtres : votre vue MJ, et une fenêtre privée connectée comme joueur (Mon affichage → Joueur suffit aussi) pour voir ce que voient les testeurs.

## Déroulé de chaque test

Chaque campagne contient ses **scènes** (menu Suivi de la partie → Préparer la séance), avec le texte à lire, vos notes et les liens vers PNJ, quêtes et rencontres. Le carnet, les documents, les indices et la carte sont prêts. Ce qui suit est le fil conducteur et ce qu’il faut montrer.

### Test 1 — Le Coffre du capitaine (1 h 30)

| Temps | Scène | À faire montrer aux joueurs |
|---|---|---|
| 0:00 | Accueil | Chacun ouvre sa **Fiche** : nom, PV, CA. Le bouton **?** en haut explique chaque écran. Les mots soulignés en pointillé (CA, Vitesse…) s’expliquent d’un clic. |
| 0:10 | Le quai | L’horloge **« La marée remonte »** est déjà créée et visible des joueurs. Avancez-la d’un segment à chaque scène. |
| 0:20 | L’épave | Ouvrez la carte **Cale du Goéland**, **Partager la carte**. Premier test : Athlétisme DD 10. Expliquez : un vrai d20, on ajoute le bonus de la fiche, vous dites si c’est réussi. |
| 0:35 | La cale | Rencontre **Rats de la cale** (3 rats géants). Chaque joueur lance son initiative (d20 + « Init. » de la fiche) et vous l’annonce ; vous la saisissez. Montrez le tour de jeu et les PV qui baissent. |
| 0:55 | La porte | Partagez le document **La plaque de cuivre** : c’est une énigme, les joueurs tapent la réponse. *Réponse : le phare.* Sinon : Pip crochète (DD 13) ou on enfonce (Force DD 15). |
| 1:10 | Le coffre | Ouvrez le repère **Coffre du capitaine** (potion, boussole, journal). Pour l’or (45 po et 30 pa) : **Inventaire & trésors → Partager l’or du butin**. Partagez le document **Journal de bord**. |
| 1:20 | Retour | Récompense de Line (10 po chacun). Montrez le **bestiaire du groupe** (Chronique → Carnet & enquête) : le rat géant y est entré tout seul. |
| 1:25 | Avis | **Chronique → Étoiles et souhaits** : ouvrez un tour de retours. Les joueurs répondent depuis leur Accueil. |

### Test 2 — Une nuit au relais du Gué-Noir (2 h)

*La coupable est Ysolde Brumefer.* Mathurin, le passeur, la faisait chanter (20 po par lune) depuis qu’il l’avait reconnue : ils faisaient partie de la même bande de contrebandiers. Trois preuves : le **gant déchiré** (chambre 2), la **page du registre** (« Y.B. : 20 po »), le **témoignage de Nell** (une silhouette gantée à minuit). Fausses pistes : la dette de Gaspard, la relique volée de Frère Anselme.

| Temps | Scène | À faire montrer aux joueurs |
|---|---|---|
| 0:00 | L’orage | Partagez la carte **Relais du Gué-Noir**. Les six PNJ sont partagés dans le **carnet** : laissez chacun ouvrir leurs fiches. Chaque héros a une **relation** avec un PNJ (fiche du PNJ). Il est 22 h au calendrier du monde. |
| 0:15 | Le cri | Avancez le temps à minuit. L’horloge **« La rivière déborde »** commence à se remplir (pleine : Ysolde s’enfuit). Révélez les indices trouvés (Chronique → Carnet & enquête → Indices). |
| 0:35 | Interrogatoires | Nell ne parle qu’en privé : **chuchotement** (✉ en haut) au joueur qui va la voir. Un interrogatoire raté avance l’horloge. Les joueurs notent leurs soupçons dans leurs notes. |
| 1:15 | Les chambres | Gant et argent dans la chambre 2, relique dans la chambre 4. Partagez **Page du registre du passeur**. |
| 1:35 | L’accusation | **Séance du jour** (menu Préparation) : lancez un vote « Qui a tué le passeur ? » avec les suspects. Les joueurs votent depuis leur Accueil. |
| 1:45 | Fuite au gué | Si Ysolde est accusée : rencontre facultative **Fuite au gué**. Sinon, elle part à l’aube. |
| 1:55 | Avis | Étoiles et souhaits. |

### Test 3 — La Mine des Échos (2 h)

| Temps | Scène | À faire montrer aux joueurs |
|---|---|---|
| 0:00 | La route | **Chronique → Monde** : démarrez un voyage vers la mine, faites régler l’**ordre de marche** par les joueurs, avancez de 8 heures, décomptez une ration. |
| 0:15 | Dans le noir | Ouvrez la carte **Mine des Échos**, **Partager la carte**. La vision est activée et la mine est sombre : Aubin et Isaure voient dans le noir, Garance et Pip doivent choisir une **torche** (menu Lumière au-dessus de la carte). Les joueurs déplacent leur jeton : le brouillard se lève tout seul, les murs cachent ce qui est derrière. |
| 0:30 | Les wagonnets | Rencontre **Kobolds des wagonnets** (4 kobolds). Ensuite, proposez un **repos court** (bouton sur la fiche). |
| 0:55 | Le puits | Piège caché **Puits masqué** : Perception DD 13 pour le repérer, sinon sauvegarde de Dextérité DD 12 ou 1d6. Repéré ou déclenché, il apparaît sur la carte des joueurs. |
| 1:05 | Le brasero | Grisk veut négocier : la mine contre les araignées. Persuasion DD 12 pour savoir où est le coffre. Combat facultatif **Grisk et sa garde**. L’horloge cachée **« Les kobolds donnent l’alerte »** vous sert si les héros traînent. |
| 1:25 | Le nid | Rencontre **Le nid des araignées** (2 araignées géantes). Isaure peut lancer **Toile** : montrez la **concentration**. Groupe en difficulté ? **Combat → Initiative et détails → Plus facile**. |
| 1:45 | Le coffre | Repère **Coffre du contremaître**, document **Carnet du contremaître** (lien avec l’objectif d’Isaure). Regardez ensemble **Chronique → Histoire → Bilan en graphiques**. |
| 1:55 | Avis | Étoiles et souhaits. |

## Après la séance

- **Étoiles et souhaits** : les réponses restent dans Chronique, même une fois le tour clos.
- **Bugs** : chaque joueur peut utiliser **Mon compte → Signaler un problème** (ou **Proposer une amélioration**). Demandez l’appareil et le navigateur utilisés, et une capture si possible. Personne ne doit envoyer de mot de passe ni de lien d’invitation dans une capture.
- **Cinq questions à poser à voix haute** (2 minutes) :
  1. Qu’est-ce qui vous a semblé le plus clair ?
  2. À quel moment avez-vous été perdus ?
  3. Avez-vous cherché un bouton sans le trouver ? Lequel ?
  4. Sur quel appareil jouiez-vous (PC, téléphone, tablette) ? Tout tenait-il à l’écran ?
  5. Rejoueriez-vous avec Chroniques ?

## Ce qui reste à votre charge

Le script n’a été essayé que sur un serveur de test (Linux), pas sur votre PC Windows. Les campagnes n’ont pas encore été jouées par de vrais joueurs : les durées sont des estimations. Si un test déborde, sautez la scène facultative (Grisk, Fuite au gué) plutôt que de presser la fin.

---

*Texte original écrit pour Chroniques. Créatures du SRD 5.1 (CC BY 4.0) ; voir les attributions dans README.md.*
