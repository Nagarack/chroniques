/* Chroniques 5.23 — contenu de l’onglet Tests : guide de l’organisateur et page pour les joueurs des trois
   campagnes de test (aventures/tests). Texte en français seulement (les campagnes de test le sont) : exclu de
   l’extraction i18n. Les noms de menus et de boutons cités ici doivent rester ceux de l’interface. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChroniquesTestGuide=api;})(typeof self!=='undefined'?self:this,function(){
 'use strict';
 const INTRO='Trois petites campagnes pour faire essayer Chroniques à quatre joueurs débutants, à distance, en 2 heures au plus. Les joueurs n’importent rien : le MJ installe la campagne ici, puis envoie un lien d’invitation à chaque joueur. Les fiches sont déjà remplies.';
 const HEROES=[
  ['Garance Lamevive','humaine, guerrière','La plus simple à jouer : idéale pour le joueur le plus timide.'],
  ['Frère Aubin','nain, clerc','Soigne et bénit. Voit dans le noir.'],
  ['Pip Sautebranche','halfeline, roublarde','Discrète et rapide, ouvre les serrures. Son objectif personnel est secret.'],
  ['Isaure Valcendre','elfe, magicienne','Beaucoup de sorts, peu de PV. Voit dans le noir.']];
 // Préparation, dans l’ordre. Chaque étape peut porter une action rendue par l’onglet (install, gm, invites, player).
 const BEFORE=[
  ['Installer la campagne du jour','Bouton « Installer » sur la carte du test, plus bas. La campagne est créée à votre nom et s’ouvre aussitôt. Déjà installée ? Le bouton en fait une copie neuve, pour un autre groupe.','install'],
  ['Confier la partie à un autre MJ (facultatif)','Ce n’est pas vous qui menez la partie ? Une fois la campagne ouverte, créez une invitation de MJ et envoyez le lien à cette personne. Elle aura tous les droits de MJ sur cette campagne seulement, et retrouvera ce guide dans son onglet Tests.','gm'],
  ['Inviter les quatre joueurs','Le jour même : un lien est valable 24 heures et ne sert qu’une fois. Un lien par personnage, un personnage par joueur.','invites'],
  ['Envoyer la page des joueurs','Elle explique comment rejoindre, lire sa fiche, faire un test et combattre. Copiez-la et envoyez-la avec l’invitation.','player'],
  ['Vérifier l’accès à distance','Les joueurs se connectent depuis chez eux : il faut l’adresse publique HTTPS du serveur. Ouvrez-la depuis un téléphone en 4G, Wi-Fi coupé, avant d’envoyer les liens.',''],
  ['Prévoir l’appel vocal','Chroniques ne transporte pas la voix : choisissez un outil d’appel (Discord, visio…) et donnez son lien avec l’invitation.',''],
  ['Garder un œil sur la vue des joueurs','En haut de l’écran, « Mon affichage » → Joueur montre ce que voient les testeurs ; revenez ensuite en Maître du Jeu.','']];
 const TESTS=[
  {code:'t1',learn:'Lire sa fiche, faire un test (d20 + bonus), premier combat (initiative, PV), énigme dans un document, coffre sur la carte, partage de l’or, bestiaire du groupe.',
   steps:[
    ['0:00','Accueil','Chacun ouvre sa Fiche : nom, PV, CA. Le bouton ? en haut explique chaque écran ; les mots soulignés en pointillé (CA, Vitesse…) s’expliquent d’un clic.'],
    ['0:10','Le quai','L’horloge « La marée remonte » est déjà créée et visible des joueurs. Avancez-la d’un segment à chaque scène.'],
    ['0:20','L’épave','Ouvrez la carte « Cale du Goéland » et cliquez sur « Partager la carte ». Premier test : Athlétisme DD 10. Expliquez : un vrai d20, on ajoute le bonus de la fiche, le MJ dit si c’est réussi.'],
    ['0:35','La cale','Rencontre « Rats de la cale » (3 rats géants). Chaque joueur lance son initiative (d20 + « Init. » de sa fiche) et vous l’annonce ; vous la saisissez. Montrez le tour de jeu et les PV qui baissent.'],
    ['0:55','La porte','Partagez le document « La plaque de cuivre » : c’est une énigme, les joueurs tapent leur réponse. Sinon : Pip crochète (DD 13) ou on enfonce la porte (Force DD 15).'],
    ['1:10','Le coffre','Ouvrez le repère « Coffre du capitaine » (potion, boussole, journal). Pour l’or (45 po et 30 pa) : Inventaire & trésors → Partager l’or du butin. Partagez le document « Journal de bord ».'],
    ['1:20','Retour','Récompense de Line (10 po chacun). Montrez le bestiaire du groupe (Chronique → Carnet & enquête) : le rat géant y est entré tout seul.'],
    ['1:25','Avis','Chronique → Étoiles et souhaits : ouvrez un tour de retours. Les joueurs répondent depuis leur Accueil.']],
   solution:'Réponse de l’énigme : le phare (« phare », « le phare » et « un phare » sont acceptés). Le capitaine Malbec est vivant, caché chez Corentin, un vieux pêcheur : piste pour une suite, sans importance pour le test.'},
  {code:'t2',learn:'Enquête : PNJ du carnet et relations, indices, documents, chuchotements, horloge, temps du monde, vote, combat facultatif.',
   steps:[
    ['0:00','L’orage','Partagez la carte « Relais du Gué-Noir ». Les six PNJ sont partagés dans le carnet : laissez chacun ouvrir leurs fiches. Chaque héros a une relation avec un PNJ. Il est 22 h au calendrier du monde.'],
    ['0:15','Le cri','Avancez le temps à minuit. L’horloge « La rivière déborde » commence à se remplir (pleine : Ysolde s’enfuit). Révélez les indices trouvés (Chronique → Carnet & enquête → Indices).'],
    ['0:35','Interrogatoires','Nell ne parle qu’en privé : chuchotement (✉ en haut) au joueur qui va la voir. Un interrogatoire raté avance l’horloge.'],
    ['1:15','Les chambres','Gant et argent dans la chambre 2, relique dans la chambre 4. Partagez « Page du registre du passeur ».'],
    ['1:35','L’accusation','Séance du jour (menu Préparation) : lancez un vote « Qui a tué le passeur ? » avec les suspects. Les joueurs votent depuis leur Accueil.'],
    ['1:45','Fuite au gué','Si Ysolde est accusée : rencontre facultative « Fuite au gué ». Sinon, elle part à l’aube.'],
    ['1:55','Avis','Étoiles et souhaits.']],
   solution:'La coupable est Ysolde Brumefer. Mathurin, le passeur, la faisait chanter (20 po par lune) depuis qu’il l’avait reconnue : ils faisaient partie de la même bande de contrebandiers. Trois preuves : le gant déchiré (chambre 2), la page du registre (« Y.B. : 20 po »), le témoignage de Nell (une silhouette gantée à minuit). Fausses pistes : la dette de Gaspard, la relique volée de Frère Anselme.'},
  {code:'t3',learn:'Exploration : voyage et rations, ordre de marche, obscurité et torches, brouillard qui se lève tout seul, piège, repos court, sorts et concentration, négociation, monstres ajustés, graphiques de la séance.',
   steps:[
    ['0:00','La route','Chronique → Monde : démarrez un voyage vers la mine, faites régler l’ordre de marche par les joueurs, avancez de 8 heures, décomptez une ration.'],
    ['0:15','Dans le noir','Ouvrez la carte « Mine des Échos » et cliquez sur « Partager la carte ». La vision est activée et la mine est sombre : Aubin et Isaure voient dans le noir, Garance et Pip choisissent une torche (menu Lumière au-dessus de la carte). Les jetons déplacés lèvent le brouillard ; les murs cachent ce qui est derrière.'],
    ['0:30','Les wagonnets','Rencontre « Kobolds des wagonnets » (4 kobolds). Ensuite, proposez un repos court (bouton sur la fiche).'],
    ['0:55','Le puits','Piège caché « Puits masqué » : Perception DD 13 pour le repérer, sinon sauvegarde de Dextérité DD 12 ou 1d6. Repéré ou déclenché, il apparaît sur la carte des joueurs.'],
    ['1:05','Le brasero','Grisk veut négocier : la mine contre les araignées. Persuasion DD 12 pour savoir où est le coffre. Combat facultatif « Grisk et sa garde ». L’horloge cachée « Les kobolds donnent l’alerte » sert si les héros traînent.'],
    ['1:25','Le nid','Rencontre « Le nid des araignées » (2 araignées géantes). Isaure peut lancer Toile : montrez la concentration. Groupe en difficulté ? Combat → Initiative et détails → Plus facile.'],
    ['1:45','Le coffre','Repère « Coffre du contremaître », document « Carnet du contremaître » (lien avec l’objectif d’Isaure). Regardez ensemble Chronique → Histoire → Bilan en graphiques.'],
    ['1:55','Avis','Étoiles et souhaits.']],
   solution:'Les kobolds fuient les araignées : une solution pacifique avec Grisk est possible. Le coffre du nid contient trois lingots d’argent (25 po pièce), deux potions de soins et le carnet du contremaître.'}];
 const AFTER=[
  'Étoiles et souhaits : les réponses restent dans Chronique, même une fois le tour clos.',
  'Bugs : chaque joueur peut utiliser Mon compte → Signaler un problème (ou Proposer une amélioration). Demandez l’appareil et le navigateur utilisés, et une capture si possible, sans mot de passe ni lien d’invitation dedans.',
  'Si la séance déborde, sautez la scène facultative (Grisk, Fuite au gué) plutôt que de presser la fin.'];
 const QUESTIONS=['Qu’est-ce qui vous a semblé le plus clair ?','À quel moment avez-vous été perdus ?','Avez-vous cherché un bouton sans le trouver ? Lequel ?','Sur quel appareil jouiez-vous (PC, téléphone, tablette) ? Tout tenait-il à l’écran ?','Rejoueriez-vous avec Chroniques ?'];
 // Page à envoyer aux joueurs : sans aucune solution. [titre, forme (text | list | steps), paragraphes]
 const PLAYER=[
  ['Bienvenue à la table !','text',['Vous allez jouer une petite aventure de Donjons et Dragons, 2 heures au plus, à distance, avec l’application Chroniques. Aucune expérience n’est nécessaire : le meneur de jeu (le MJ) vous guide, et votre personnage est déjà prêt.']],
  ['Ce qu’il vous faut','list',['Un ordinateur, une tablette ou un téléphone avec un navigateur récent (Chrome, Edge, Firefox ou Safari).','L’appel vocal que le MJ vous indique : Chroniques ne transporte pas la voix.','Des dés. Chroniques ne lance jamais les dés à votre place : on lance de vrais dés. Pas de dés chez vous ? Une application de dés sur téléphone fera l’affaire. Le plus utile est le d20, le dé à 20 faces.','Le lien d’invitation envoyé par le MJ. Il ne sert qu’une fois et expire au bout de 24 heures.']],
  ['Rejoindre la partie','steps',['Ouvrez le lien d’invitation.','Choisissez un nom, celui que les autres verront, et un mot de passe d’au moins 12 caractères. Notez-le : il vous servira si vous revenez.','Vous arrivez sur votre Accueil, avec votre personnage. Sur téléphone, les boutons sont en bas de l’écran : Accueil, Fiche, Combat, Plus et Aide.']],
  ['Les trois gestes à connaître','text',['Lire sa fiche. Ouvrez Fiche. En haut : votre CA (classe d’armure : plus elle est haute, plus vous êtes dur à toucher), votre bonus d’initiative et vos PV (points de vie). Les mots soulignés en pointillé s’expliquent d’un clic. Le bouton ? en haut de l’écran explique la page où vous êtes.','Faire un test. Le MJ dit par exemple : « Fais un test de Sagesse (Perception) ». Lancez un d20, ajoutez le bonus écrit sur votre fiche et annoncez le total. Le MJ vous dit ce qui se passe.','Combattre. Au début d’un combat, chacun lance un d20, ajoute son bonus d’initiative (« Init. » en haut de la fiche) et annonce le total : le MJ l’entre, et l’application range tout le monde dans l’ordre de passage. À votre tour, décrivez ce que fait votre personnage. Blessé ? Retirez vos PV avec le bouton Dégâts de votre fiche, ou laissez le MJ le faire.']],
  ['Pendant la partie','list',['Une carte (menu Cartes) avec un jeton à votre nom, que vous pouvez déplacer.','Un document envoyé par le MJ : lettre, affiche ou énigme. Pour une énigme, tapez votre réponse ; si elle est juste, le document s’ouvre pour tout le groupe.','Un message privé du MJ, rien que pour vous : l’enveloppe ✉ en haut de l’écran.','Un vote du groupe, sur votre Accueil.']],
  ['À la fin','text',['Le MJ ouvre « Étoiles et souhaits » : sur votre Accueil, écrivez une chose que vous avez aimée (l’étoile) et une chose que vous aimeriez (le souhait). Vos remarques sur l’application comptent autant que l’aventure. Si quelque chose ne marche pas ou vous a perdu, dites-le, ou utilisez Mon compte → Signaler un problème.','N’envoyez jamais votre mot de passe ni votre lien d’invitation dans une capture d’écran. Bonne partie !']]];
 function test(code){return TESTS.find(t=>t.code===code)||null;}
 // Texte brut à copier dans un message ou un e-mail.
 function playerText(){return PLAYER.map(([h,kind,ps])=>h+'\n\n'+(kind==='list'?ps.map(p=>'- '+p).join('\n'):kind==='steps'?ps.map((p,i)=>(i+1)+'. '+p).join('\n'):ps.join('\n\n'))).join('\n\n');}
 return {INTRO,HEROES,BEFORE,TESTS,AFTER,QUESTIONS,PLAYER,test,playerText};
});
