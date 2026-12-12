#!/usr/bin/env node
'use strict';
/* Chroniques — construit les trois campagnes de test (5.22) pour des joueurs débutants, en ligne, 2 h au plus chacune.
   Texte original écrit pour Chroniques ; créatures du SRD 5.1 (CC BY 4.0) prises dans le bestiaire de l’application.
   Chaque fichier est un modèle de campagne ordinaire (importable aussi à la main par le MJ) avec en plus une partie
   « test » : niveau, personnages prêts à jouer et mise en place (murs, jetons, relations, horloges…) appliquée par
   scripts/installer-campagnes.js. Les joueurs n’importent rien.
   Usage : node scripts/dev/build-test-campaigns.js  → aventures/tests/t1-*.json, t2-*.json, t3-*.json */
const fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..','..');const OUT=path.join(ROOT,'aventures','tests');
const CARTES=JSON.parse(fs.readFileSync(path.join(__dirname,'cartes-tests.json'),'utf8')).maps;
const B=require(path.join(ROOT,'src','bestiary.js'));B.loadFull();

// ---------- Outils ----------
const pad=(s,n=10)=>String(s).replace(/[^a-z0-9]/gi,'').toLowerCase().padEnd(n,'0').slice(0,n);
const carte=id=>{const m=CARTES.find(x=>x.id===id);if(!m)throw new Error('Carte inconnue : '+id);return m;};
// Case (colonne, ligne) → coordonnées 0–1000 de Chroniques.
const at=(mapId,cx,cy)=>{const m=carte(mapId);return {x:Math.round(cx/m.cols*1000),y:Math.round(cy/m.rows*1000)};};
function tpl(key,srd,extra={}){const m=B.get(srd);if(!m)throw new Error('Créature SRD absente : '+srd);return {id:'tpl-'+pad(key,11),...B.creatureValues(m,{visibility:'hidden'}),...extra,icon:''};}
const enc=(key,name,notes,groups)=>({id:'enc-'+pad(key,11),name,notes,groups:groups.map(([t,q],i)=>({id:'grp-'+pad(key,8)+i+'00',templateId:'tpl-'+pad(t,11),quantity:q}))});
const entry=(prefix,i,[title,summary,privateNotes,context,visibility,extra])=>({id:'cp-'+prefix+i+'00000',title,summary,privateNotes,context,visibility,status:'',date:'',...(extra||{})});
function mapEntry(mapId,title,summary,pins){const m=carte(mapId);const img=fs.readFileSync(path.join(ROOT,'assets','aventures','tests',mapId+'.webp'));
 return {id:'map-'+pad(mapId,11),title,summary,visibility:'private',grid:{cells:m.cols,scale:'1,5 m'},image:{mime:'image/webp',base64:img.toString('base64')},
  markers:pins.map(([title,description,cx,cy,symbol,visibility],i)=>({id:'pin-'+pad(mapId,6)+i+'000',title,description,visibility:visibility||'private',...at(mapId,cx,cy),symbol,linked:null,builtin:null}))};}

// ---------- Personnages prêts à jouer (les mêmes héros aux niveaux 1, 2 et 3) ----------
// Règles 2024 (édition par défaut de Chroniques) : l’historique donne +2/+1 ; l’espèce n’en donne pas.
const HEROES=[
 {key:'garance',name:'Garance Lamevive',job:'Guerrière',classId:'fighter',subclass:'Champion',
  origin:{speciesId:'human',variantId:null,backgroundId:'soldier',plus2:'str',plus1:'con'},base:{str:14,dex:12,con:14,int:10,wis:12,cha:10},
  hp:[12,20,28],ac:18,speed:9,passive:[11,11,11],
  res:lvl=>[['Second souffle',lvl>=2?2:1,'short'],...(lvl>=2?[['Fougue',1,'short']]:[])],
  abilities:lvl=>[
   {name:'Épée longue',type:'action',description:`Attaque : +5 au toucher, 1d8+3 tranchant (1d10+3 à deux mains).`},
   {name:'Second souffle',type:'bonus',description:`Récupère 1d10+${lvl} PV.`,resource:'Second souffle'},
   ...(lvl>=2?[{name:'Fougue',type:'free',description:'Une action de plus pendant ce tour (pas de sort en plus).',resource:'Fougue'}]:[]),
   ...(lvl>=3?[{name:'Critique amélioré',type:'free',description:'Vos attaques font un coup critique sur 19 ou 20.'}]:[])],
  inventory:[['Épée longue','weapon',1,1.5,true],['Cotte de mailles','armor',1,27.5,true],['Bouclier','armor',1,3,true],['Arbalète légère','weapon',1,2.5,false],['Carreaux d’arbalète','consumable',20,0.75,false],['Torche','consumable',3,0.5,false],['Rations de voyage','consumable',5,1,false],['Corde de chanvre (15 m)','tool',1,5,false]],
  coins:{gp:12,sp:5},spells:()=>[],
  notes:'Ancienne recrue de la garde côtière. Franche, protectrice, elle se place toujours devant les autres.',
  arc:{text:'Retrouver l’épée de son père, perdue avec son bateau au large de Port-Salant',secret:false}},
 {key:'aubin',name:'Frère Aubin',job:'Clerc',classId:'cleric',subclass:'Domaine de la Vie',
  origin:{speciesId:'dwarf',variantId:null,backgroundId:'acolyte',plus2:'wis',plus1:'cha'},base:{str:14,dex:10,con:14,int:10,wis:14,cha:11},
  hp:[11,19,27],ac:18,speed:9,passive:[13,13,13],
  res:lvl=>lvl>=2?[['Conduit divin',2,'short']]:[],
  abilities:lvl=>[
   {name:'Masse d’armes',type:'action',description:'Attaque : +4 au toucher, 1d6+2 contondant.'},
   ...(lvl>=2?[{name:'Conduit divin : préserver la vie',type:'action',description:`Répartit ${5*lvl} PV de soins entre les créatures proches (jusqu’à la moitié de leurs PV).`,resource:'Conduit divin'}]:[])],
  inventory:[['Masse d’armes','weapon',1,2,true],['Cotte de mailles','armor',1,27.5,true],['Bouclier','armor',1,3,true],['Symbole sacré','other',1,0.5,true],['Trousse de soins','tool',10,1.5,false],['Torche','consumable',2,0.5,false],['Rations de voyage','consumable',5,1,false]],
  coins:{gp:8,sp:10},
  spells:lvl=>[['sacred-flame',true],['guidance',true],['spare-the-dying',true],['cure-wounds',true],['bless',true],['healing-word',true],['shield-of-faith',true],
   ...(lvl>=3?[['aid',true],['lesser-restoration',true],['spiritual-weapon',true]]:[])],
  notes:'Nain des montagnes devenu prêtre itinérant. Calme, gourmand, il bénit tout, y compris les repas.',
  arc:{text:'Bâtir un petit sanctuaire là où les gens en ont besoin',secret:false}},
 {key:'pip',name:'Pip Sautebranche',job:'Roublarde',classId:'rogue',subclass:'Voleur',
  origin:{speciesId:'halfling',variantId:null,backgroundId:'criminal',plus2:'dex',plus1:'con'},base:{str:8,dex:14,con:12,int:12,wis:12,cha:14},
  hp:[9,15,21],ac:14,speed:9,passive:[13,13,13],
  res:()=>[],
  abilities:lvl=>[
   {name:'Épée courte',type:'action',description:'Attaque : +5 au toucher, 1d6+3 perforant.'},
   {name:'Arc court',type:'action',description:'Attaque à distance : +5 au toucher, 1d6+3 perforant (24/96 m).'},
   {name:'Attaque sournoise',type:'free',description:`Une fois par tour, +${lvl>=3?2:1}d6 dégâts si vous avez l’avantage ou un allié à côté de la cible.`},
   ...(lvl>=2?[{name:'Ruse',type:'bonus',description:'Foncer, se désengager ou se cacher en action bonus.'}]:[]),
   ...(lvl>=3?[{name:'Mains lestes',type:'bonus',description:'Utiliser un objet ou des outils de voleur en action bonus.'}]:[])],
  inventory:[['Épée courte','weapon',1,1,true],['Arc court','weapon',1,1,false],['Flèches','consumable',20,0.05,false],['Armure de cuir','armor',1,5,true],['Outils de voleur','tool',1,0.5,false],['Torche','consumable',2,0.5,false],['Rations de voyage','consumable',5,1,false]],
  coins:{gp:15,cp:30},spells:()=>[],
  notes:'Petite, rapide et curieuse de tout. Elle parle beaucoup, surtout quand elle ment.',
  arc:{text:'Rembourser en secret sa dette envers la guilde des voleurs',secret:true}},
 {key:'isaure',name:'Isaure Valcendre',job:'Magicienne',classId:'wizard',subclass:'Évocateur',
  origin:{speciesId:'elf',variantId:'high',backgroundId:'sage',plus2:'int',plus1:'con'},base:{str:8,dex:14,con:12,int:14,wis:12,cha:10},
  hp:[7,12,17],ac:12,speed:9,passive:[13,13,13],
  res:()=>[['Restauration arcanique',1,'long']],
  abilities:()=>[
   {name:'Bâton',type:'action',description:'Attaque : +1 au toucher, 1d6-1 contondant.'},
   {name:'Restauration arcanique',type:'free',description:'Pendant un repos court, récupère des emplacements de sorts.',resource:'Restauration arcanique'}],
  inventory:[['Bâton','weapon',1,2,true],['Grimoire','other',1,1.5,false],['Sacoche à composantes','tool',1,1,true],['Encre et plume','tool',1,0,false],['Torche','consumable',2,0.5,false],['Rations de voyage','consumable',5,1,false]],
  coins:{gp:10,sp:8},
  spells:lvl=>[['fire-bolt',true],['mage-hand',true],['light',true],['prestidigitation',true],['magic-missile',true],['sleep',true],['shield',true],['burning-hands',true],['detect-magic',false],['thunderwave',lvl>=2],
   ...(lvl>=3?[['misty-step',true],['web',true],['scorching-ray',false]]:[])],
  notes:'Jeune elfe érudite, un peu distraite. Elle prend des notes sur tout et n’aime pas l’eau.',
  arc:{text:'Retrouver le grimoire de son maître disparu',secret:false}}
];
function pregen(h,level){const i=level-1;const final=Object.fromEntries(Object.entries(h.base).map(([k,v])=>[k,v+(h.origin.plus2===k?2:h.origin.plus1===k?1:0)]));
 return {key:h.key,origin:h.origin,baseScores:h.base,arc:h.arc,
  data:{format:'chroniques-personnage',version:1,character:{name:h.name,role:'',job:h.job,level,xp:[0,300,900][i],hpMax:h.hp[i],ac:h.ac,passive:h.passive[i],speed:h.speed,scores:final,
   classId:h.classId,subclass:level>=3?h.subclass:'',resources:h.res(level).map(([name,max,rest])=>({name,max,rest})),abilities:h.abilities(level),
   inventory:h.inventory.map(([name,category,quantity,weight,equipped])=>({name,category,quantity,weight,equipped})),coins:h.coins,
   spells:h.spells(level).map(([spellId,prepared])=>({spellId,prepared})),companions:[],privateNotes:h.notes,history:[]}}};}

// ---------- Mise en place commune ----------
// Petit langage lu par scripts/installer-campagnes.js : les entrées sont retrouvées par leur titre (les identifiants sont renouvelés à l’import).
// Murs et portes : coordonnées en cases dans cartes-tests.json → 0–1000 de Chroniques (mêmes tracés que le dessin).
function wallsOf(mapId){const m=carte(mapId);const X=v=>Math.round(v/m.cols*1000),Y=v=>Math.round(v/m.rows*1000);const out=[];
 for(const line of m.walls)for(let i=0;i+1<line.length;i++)out.push({x1:X(line[i][0]),y1:Y(line[i][1]),x2:X(line[i+1][0]),y2:Y(line[i+1][1])});
 for(const [x1,y1,x2,y2,open] of m.doors)out.push({x1:X(x1),y1:Y(y1),x2:X(x2),y2:Y(y2),door:true,open:open===true});
 return out;}
const walls=(mapTitle,mapId)=>({do:'walls',map:mapTitle,walls:wallsOf(mapId)});
const pcTokens=(mapTitle,mapId,cells)=>({do:'pcTokens',map:mapTitle,at:cells.map(([cx,cy])=>at(mapId,cx,cy))});

// ---------- T1 : Le Coffre du capitaine ----------
function t1(){
 const templates=[tpl('t1rat','rat-geant')];
 const encounters=[enc('t1rats','Rats de la cale','Trois rats géants dans la cale avant, attirés par les vivres. Premier combat : prenez le temps d’expliquer l’initiative et le tour de jeu.',[['t1rat',3]])];
 const places=[
  ['Port-Salant','Petit port de pêche battu par la brume. Une auberge, La Morue joyeuse, un quai et une cinquantaine de maisons.','Point de départ. Tout le monde connaît le capitaine Malbec.','Côte de la Pointe-Grise','shared'],
  ['L’épave du Goéland','Le bateau du capitaine Malbec, échoué sur les rochers de l’anse aux Mouettes. À marée basse, on peut y entrer à pied.','La cale avant est inondée à moitié ; la cabine du capitaine est fermée par une serrure à énigme que Malbec a fait poser lui-même.','Anse aux Mouettes','shared']
 ].map((x,i)=>entry('t1pl',i,x));
 const npcs=[
  ['Line Malbec','Fille du capitaine, trente ans, patronne de la corderie du port.','Elle demande aux héros de rapporter le coffre de son père avant que la marée remonte. Elle paie 10 po chacun et laisse le contenu du coffre au groupe, sauf le journal de bord.','Port-Salant','shared',{attitude:'amical'}],
  ['Capitaine Hérold Malbec','Vieux loup de mer, disparu dans le naufrage du Goéland.','Il a survécu ! Il s’est réfugié chez un ami pêcheur, honteux d’avoir perdu son bateau. Le journal de bord le dit à demi-mot (piste pour une suite).','Inconnu','private',{attitude:'neutre'}]
 ].map((x,i)=>entry('t1npc',i,x));
 const quests=[{...entry('t1q',0,['Le coffre du capitaine','Line Malbec demande de rapporter le coffre de son père, resté dans l’épave du Goéland. Il faut faire vite : la marée remonte.','Récompense : 10 po chacun. Le contenu du coffre revient au groupe (45 po, 30 pa, une potion de soins, une boussole), sauf le journal de bord.','Anse aux Mouettes','shared']),status:'active',
  objectives:[['Entrer dans l’épave à marée basse',false],['Traverser la cale avant',false],['Ouvrir la cabine du capitaine',false],['Rapporter le coffre à Line',false],['Découvrir ce qu’est devenu le capitaine',true]].map(([text,secret],i)=>({id:'obj-t1q'+i+'0000',text,secret}))}];
 const ref={places,npcs,quests,encounters};
 const link=(type,i)=>({type,id:type==='encounters'?encounters[i].id:ref[type][i].id});
 const scenes=[
  ['Le quai de Port-Salant','Line Malbec propose la mission. Faites présenter les personnages (chacun lit sa fiche : nom, classe, une phrase).','La brume colle aux toits d’ardoise. Sur le quai, une femme aux mains couvertes de corde vous fait signe : « C’est vous, les aventuriers ? Mon père a perdu son bateau sur les rochers de l’anse. Son coffre est encore dedans. Il faut y aller maintenant : dans deux heures, la mer aura tout recouvert. »','Démarrez l’horloge « La marée remonte » (visible des joueurs) et avancez-la d’un segment à chaque scène, ou quand ils traînent. Montrez où lire sa fiche, ses PV et sa CA.',[['npcs',0],['quests',0],['places',0]]],
  ['L’épave à marée basse','Les héros entrent dans l’épave par une brèche, puis descendent par une échelle.','Le Goéland est couché sur le flanc, sa coque ouverte comme une coquille de noix. Des algues pendent du bastingage. Par une brèche, on aperçoit une échelle qui descend dans le noir, vers un clapotis inquiétant.','Premier test : Force (Athlétisme) DD 10 pour descendre sans glisser (échec : 1 PV et un plouf). Expliquez le principe : un d20 réel, on ajoute le bonus de la fiche, le MJ dit si c’est réussi. Ouvrez la carte « Cale du Goéland » et cliquez sur « Partager la carte » : les joueurs la voient, avec leurs jetons.',[['places',1]]],
  ['La cale avant','Trois rats géants dans la cale.','Des caisses éventrées flottent dans une eau noire qui sent le poisson pourri. Quelque chose couine. Puis deux, puis trois paires d’yeux rouges s’allument entre les tonneaux.','Lancez la rencontre « Rats de la cale ». Chaque joueur lance son initiative (d20 + « Init. » en haut de sa fiche) et vous annonce le total : saisissez-le. Montrez le tour de jeu, les PV qui baissent, la fiche du rat dans le bestiaire du groupe une fois le combat fini.',[['encounters',0]]],
  ['La porte de la cabine','La cabine du capitaine est fermée par une serrure à énigme.','Au fond de la cale, une porte de chêne bardée de cuivre. Pas de trou de serrure : à la place, une plaque gravée et une roue de lettres. On lit une énigme.','Partagez le document « La plaque de cuivre » : c’est une énigme, les joueurs tapent leur réponse dans l’application. Réponse : le phare. Autre solution : Pip crochète la porte (Dextérité avec outils de voleur, DD 13), ou on l’enfonce (Force DD 15, deux essais avant que la marée gagne un segment).',[]],
  ['Le coffre du capitaine','Le coffre, la boussole et le journal de bord.','La cabine est restée presque sèche. Sous la couchette, un coffre de marin fermé par une simple lanière. Dedans : une bourse bien lourde, une fiole rouge, une boussole de cuivre et un carnet relié de cuir.','Ouvrez le coffre sur la carte (repère « Coffre du capitaine ») et laissez les joueurs se répartir les objets. Pour l’or (45 po et 30 pa), utilisez « Partager l’or du butin » dans l’onglet du coffre du groupe. Partagez le document « Journal de bord ».',[['quests',0]]],
  ['Retour au port','Line récupère le journal de son père.','Quand vous ressortez, l’eau vous arrive déjà aux genoux. Sur le quai, Line serre le journal contre elle et lit la dernière page. Elle sourit, pour la première fois.','Fin de la séance de test : donnez la récompense, ouvrez « Étoiles et souhaits » pour recueillir l’avis des joueurs.',[['npcs',0]]]
 ].map(([title,summary,readAloud,gmNotes,links],i)=>({id:'sc-t1sc'+i+'00000',title,summary,readAloud,gmNotes,status:'planned',visibility:'private',links:links.map(([t,k])=>link(t,k))}));
 const handouts=[
  {id:'doc-t1plaque000',title:'La plaque de cuivre',text:'Gravé sur la porte de la cabine :\n\n« Je veille sans dormir,\nje brille sans brûler le jour,\nje guide les marins\nsans jamais quitter la côte.\nQui suis-je ? »',lock:{question:'Quelle est la réponse de l’énigme ?',answers:['phare','le phare','un phare']}},
  {id:'doc-t1journal0',title:'Journal de bord du Goéland',text:'Dernière page, d’une écriture tremblée :\n\n« Les rochers de l’anse, de nuit, sans lune. Ma faute. J’ai sauté à temps. Je n’ose pas revenir au port les mains vides. Je suis chez le vieux Corentin, à la pointe. Line, pardonne-moi. »'}
 ];
 const clues=[{id:'clue-t1vivant',title:'Le capitaine est vivant ?',text:'La dernière page du journal laisse penser que le capitaine a survécu au naufrage.',gmNote:'Il se cache chez Corentin, un vieux pêcheur de la pointe. Piste pour une suite.',tag:'question'}];
 const items=[{id:'hb-t1boussole0',name:'Boussole du capitaine',description:'Boussole de cuivre gravée « H. M. ». Son aiguille ne tremble jamais, même dans la tempête.',notes:'Objet ordinaire mais précieux pour Line.',category:'treasure',rarity:'',attunement:false,weight:0.5,chargesMax:0,icon:''}];
 const loot=[{id:'loot-t1bourse0',name:'Bourse du capitaine',description:'45 po et 30 pa. À partager avec « Partager l’or du butin ».',category:'treasure',quantity:1,weight:0.5}];
 const MAP='Cale du Goéland';
 const maps=[mapEntry('cale',MAP,'Cale de l’épave, à marée basse. Une case = 1,5 m.',[
  ['Échelle','Descente depuis la brèche. Athlétisme DD 10.',4,6,'place','shared'],['Les rats','Trois rats géants entre les caisses.',8,5,'monster'],['Porte de la cabine','Serrure à énigme (réponse : le phare). Crocheter DD 13, enfoncer DD 15.',11,6,'quest'],['Coffre du capitaine','Sous la couchette.',16.8,5.9,'chest']])];
 const template=base('Test 1 — Le Coffre du capitaine','Campagne de test pour 4 joueurs débutants, niveau 1, environ 1 h 30. Découverte : fiche, tests de caractéristique, premier combat, énigme, coffre et partage de l’or.',
  {places,quests,npcs},scenes,templates,encounters,items,handouts,clues,loot,[],maps);
 template.test={code:'t1',level:1,minutes:90,
  setup:[walls(MAP,'cale'),pcTokens(MAP,'cale',[[3.2,7],[4.2,7.2],[3.4,8.1],[4.6,8.3]]),
   {do:'loot',map:MAP,marker:'Coffre du capitaine',values:[{name:'Potion de soins',category:'potion',quantity:1,weight:0.25,description:'Rend 2d4+2 PV.'},{name:'Boussole du capitaine',category:'treasure',quantity:1,weight:0.5,description:'Boussole de cuivre gravée « H. M. ».'},{name:'Journal de bord du Goéland',category:'other',quantity:1,weight:0.5,description:'À rendre à Line Malbec.'}]},
   {do:'clock',values:{label:'La marée remonte',segments:6,kind:'danger',visible:true,note:'Pleine : la cale est sous l’eau, il faut ressortir.'}},
   {do:'relation',npc:'Line Malbec',pc:'Garance Lamevive',kind:'ami',note:'Elles ont grandi sur le même quai.'}]};
 return template;}

// ---------- T2 : Une nuit au relais du Gué-Noir ----------
function t2(){
 const bandit=B.get('bandit');
 const templates=[tpl('t2thug','srd-thug'),{id:'tpl-'+pad('t2ysolde',11),...B.creatureValues(bandit,{visibility:'hidden'}),srd:'',name:'Ysolde Brumefer',hpMax:27,ac:13,
  actions:'Dague : +5 au toucher, 1d4+3 perforant. Deux attaques par tour. Arbalète de poing : +5 (9/36 m), 1d6+3 perforant.',traits:'Repli (une fois par combat) : quand elle tombe sous 10 PV, elle se désengage et court vers le radeau.',notes:'La coupable. Bâtie sur le Bandit du SRD, renforcée.',abilities:{str:10,dex:16,con:12,int:13,wis:11,cha:14},cr:'1',icon:''}];
 const encounters=[enc('t2final','Fuite au gué','Facultatif. Démasquée, Ysolde tente de fuir par le radeau du passeur avec deux complices arrivés par la rivière.',[['t2ysolde',1],['t2thug',2]])];
 const places=[
  ['Le relais du Gué-Noir','Auberge de bois au bord de la rivière Noire : salle commune, cuisine, écurie. Le seul endroit sec à des lieues à la ronde.','Toutes les portes de l’étage sont fermées de l’intérieur à minuit, sauf celle d’Ysolde qui a été huilée récemment.','Route du Nord','shared'],
  ['Le gué de la rivière Noire','Passage à gué et radeau du passeur. Ce soir, l’eau monte d’heure en heure.','À l’aube, le gué sera noyé : la coupable veut passer avant.','Route du Nord','shared']
 ].map((x,i)=>entry('t2pl',i,x));
 const npcs=[
  ['Ysolde Brumefer','Marchande de draps, élégante, polie, toujours gantée.','COUPABLE. Ancienne contrebandière des « Rats du gué ». Mathurin l’a reconnue et la faisait chanter (20 po par lune). Elle l’a assommé avec le tisonnier de l’écurie et a repris l’argent. Elle porte des gants pour cacher une coupure fraîche.','Chambre 2','shared',{attitude:'neutre'}],
  ['Gaspard Roncier','Aubergiste bourru, grand et fatigué.','Fausse piste : il devait 30 po à Mathurin et ne s’en cache pas. Il était en cuisine toute la soirée (Nell confirme).','Relais du Gué-Noir','shared',{attitude:'mefiant'}],
  ['Nell Roncier','Palefrenière du relais, fille de Gaspard, vingt ans, franc-parler.','Témoin clé : à minuit, elle a vu une lanterne dans l’écurie et une silhouette gantée. Elle n’ose pas le dire devant tout le monde : utilisez un chuchotement.','Écurie','shared',{attitude:'amical'}],
  ['Frère Anselme','Pèlerin maigre et nerveux, qui serre son sac contre lui.','Fausse piste : il cache une relique volée à son monastère (un doigt de saint dans un reliquaire). Il ment sur tout, mais n’a rien fait au passeur.','Chambre 4','shared',{attitude:'mefiant'}],
  ['Ode Vasseur','Sergente de la garde en permission, voix forte, un peu ivre.','Elle veut une arrestation rapide et accuse Gaspard. Si les héros présentent des preuves, elle les soutient.','Salle commune','shared',{attitude:'neutre'}],
  ['Mathurin le passeur','Passeur du gué depuis vingt ans. Retrouvé mort dans l’écurie.','Ancien membre des Rats du gué, il faisait chanter Ysolde. Son registre contient la preuve.','Écurie','shared',{attitude:''}]
 ].map((x,i)=>entry('t2npc',i,x));
 const factions=[entry('t2fac',0,['Les Rats du gué','Ancienne bande de contrebandiers de la rivière Noire.','Dissoute il y a dix ans. Ysolde et Mathurin en faisaient partie.','Rivière Noire','private'])];
 const quests=[{...entry('t2q',0,['Qui a tué le passeur ?','Mathurin, le passeur, a été retrouvé mort dans l’écurie du relais. Personne ne peut partir avant l’aube : il faut trouver le coupable avant qu’il ne s’enfuie par le gué.','Coupable : Ysolde. Preuves : le gant déchiré, la page du registre, le témoignage de Nell.','Relais du Gué-Noir','shared']),status:'active',
  objectives:[['Examiner le corps et l’écurie',false],['Interroger les clients',false],['Réunir trois preuves',false],['Désigner le coupable (vote)',false],['Découvrir ce que cache Frère Anselme',true]].map(([text,secret],i)=>({id:'obj-t2q'+i+'0000',text,secret}))}];
 const ref={places,npcs,quests,encounters};
 const link=(type,i)=>({type,id:type==='encounters'?encounters[i].id:ref[type][i].id});
 const scenes=[
  ['L’orage','Les héros arrivent trempés au relais. Présentation des clients.','La pluie tombe si fort qu’on n’entend plus la rivière. Une lanterne se balance au-dessus d’une porte : « Relais du Gué-Noir ». À l’intérieur, un feu, une odeur de soupe et cinq paires d’yeux qui se tournent vers vous.','Partagez la carte « Relais du Gué-Noir ». Présentez chaque PNJ (ils sont dans le carnet, partagés). Laissez les joueurs consulter la fiche des PNJ et les relations de leur personnage. Calendrier du monde : 22 h.',[['places',0],['npcs',1],['npcs',2],['npcs',3],['npcs',4]]],
  ['Un cri dans l’écurie','Nell découvre le corps de Mathurin.','Un hurlement traverse la cour. Dans l’écurie, à la lueur d’une lanterne, le passeur est étendu dans la paille. Sa bourse a disparu. Un tisonnier taché de sang traîne près de l’abreuvoir.','Avancez le temps du monde à minuit. Révélez les indices quand les joueurs cherchent (Sagesse (Perception) ou Intelligence (Investigation) DD 12). Démarrez l’horloge « La rivière déborde ».',[['npcs',5],['quests',0]]],
  ['Les interrogatoires','Les héros questionnent les suspects.','Les clients se regardent en chien de faïence. La sergente Vasseur frappe la table : « Personne ne quitte cette salle tant que ce n’est pas réglé ! »','Chacun ment un peu. Nell ne parle qu’en privé : envoyez un chuchotement au joueur qui va la voir. Chaque interrogatoire raté ou long avance l’horloge d’un segment.',[['npcs',0],['npcs',1],['npcs',2],['npcs',3],['npcs',4]]],
  ['Les chambres','Fouille de l’étage.','Un couloir étroit, cinq portes. Le plancher grince à chaque pas. Sous la porte de la chambre 2, une trace de boue fraîche.','Chambre 2 : le gant déchiré et l’argent du passeur cousu dans un drap. Chambre 4 : la relique d’Anselme. Partagez le document « Page du registre » s’ils fouillent les affaires du passeur.',[['places',0]]],
  ['L’accusation','Les joueurs désignent le coupable.','Toute l’auberge est réunie autour du feu. Dehors, la rivière gronde. C’est le moment : qui a tué Mathurin ?','Lancez un vote « Qui a tué le passeur ? » avec les suspects. Si c’est Ysolde, elle tente de fuir : rencontre facultative « Fuite au gué ». Sinon, elle part à l’aube et la sergente arrête le mauvais suspect.',[['encounters',0]]],
  ['L’aube','Fin de la nuit.','La pluie s’arrête. Une lumière grise monte sur la rivière gonflée. Le relais semble plus petit, d’un coup, et plus calme.','Ouvrez « Étoiles et souhaits ». Faites cocher les objectifs de quête.',[['places',1]]]
 ].map(([title,summary,readAloud,gmNotes,links],i)=>({id:'sc-t2sc'+i+'00000',title,summary,readAloud,gmNotes,status:'planned',visibility:'private',links:links.map(([t,k])=>link(t,k))}));
 const handouts=[
  {id:'doc-t2registre',title:'Page du registre du passeur',text:'Une page arrachée au registre de Mathurin, glissée dans sa botte :\n\nPassages de la lune :\n— un chariot de laine, 2 pa\n— Frère pèlerin, à pied, 1 pc\n— Y.B. : 20 po. « Elle paiera tant qu’elle voudra garder son joli nom. »'},
  {id:'doc-t2avis0000',title:'Avis de la sergente Vasseur',text:'PAR ORDRE DE LA GARDE\n\nNul ne quittera le relais du Gué-Noir avant l’aube.\nToute personne surprise près du gué sera tenue pour suspecte.\n\n— Ode Vasseur, sergente'}
 ];
 const clues=[
  ['Le tisonnier','Un tisonnier taché de sang, près de l’abreuvoir. Le coup a été porté par-derrière, à la tête.','Il vient de la cheminée de l’écurie. N’importe qui a pu le prendre.','objet'],
  ['Le gant déchiré','Un gant de femme, en cuir fin, déchiré et taché de boue, sous le lit de la chambre 2.','Il appartient à Ysolde : elle s’est coupée sur le crochet de la stalle.','objet'],
  ['La lanterne de minuit','Nell a vu une lanterne dans l’écurie à minuit et une silhouette gantée.','Ne se révèle qu’en privé (chuchotement).','personne'],
  ['La dette de l’aubergiste','Gaspard devait 30 po au passeur. Il le dit lui-même.','Fausse piste : il était en cuisine.','personne'],
  ['Le sac du pèlerin','Frère Anselme ne lâche jamais son sac et ment sur son monastère.','Fausse piste : une relique volée.','personne'],
  ['Qui est Y.B. ?','Le registre parle d’une « Y.B. » qui payait 20 po par lune.','Ysolde Brumefer.','question']
 ].map(([title,text,gmNote,tag],i)=>({id:'clue-t2c'+i+'0000',title,text,gmNote,tag}));
 const loot=[{id:'loot-t2bourse0',name:'Bourse du passeur',description:'60 po, cousues dans un drap de la chambre 2.',category:'treasure',quantity:1,weight:0.5}];
 const MAP='Relais du Gué-Noir';
 const maps=[mapEntry('relais',MAP,'Rez-de-chaussée du relais : salle commune, cuisine, écurie. Une case = 1,5 m.',[
  ['Salle commune','Feu, quatre tables, le comptoir.',4,4,'place','shared'],['Cuisine','Gaspard toute la soirée.',13,3,'npc'],['Corps de Mathurin','Dans la paille, près de l’abreuvoir.',12.5,9.5,'quest'],['Tisonnier','Indice « Le tisonnier ».',14,8.5,'item'],['Escalier des chambres','Chambres 1 à 5 à l’étage.',9,10,'portal']])];
 const template=base('Test 2 — Une nuit au relais du Gué-Noir','Campagne de test pour 4 joueurs débutants, niveau 2, environ 2 h. Enquête : PNJ et relations, indices, documents, chuchotements, horloge, temps du monde, vote, combat facultatif.',
  {places,quests,npcs,factions},scenes,templates,encounters,[],handouts,clues,loot,[],maps);
 template.test={code:'t2',level:2,minutes:120,
  setup:[walls(MAP,'relais'),pcTokens(MAP,'relais',[[3,4.5],[4,4.6],[3.2,5.6],[4.4,5.6]]),
   {do:'faction',faction:'Les Rats du gué',members:['Ysolde Brumefer','Mathurin le passeur']},
   {do:'relation',npc:'Ode Vasseur',pc:'Garance Lamevive',kind:'mentor',note:'Garance a fait ses classes sous ses ordres.'},
   {do:'relation',npc:'Frère Anselme',pc:'Frère Aubin',kind:'autre',note:'Ils disent venir du même ordre, mais Aubin ne le reconnaît pas.'},
   {do:'relation',npc:'Nell Roncier',pc:'Pip Sautebranche',kind:'ami',note:'Elles ont joué aux dés ensemble l’été dernier.'},
   {do:'relation',npc:'Ysolde Brumefer',pc:'Isaure Valcendre',kind:'autre',note:'Elle lui a vendu du papier de grimoire l’an dernier.'},
   {do:'relation',npc:'Gaspard Roncier',pc:'Pip Sautebranche',kind:'dette',note:'Pip lui doit deux nuits et un repas.',secret:true},
   {do:'clock',values:{label:'La rivière déborde',segments:6,kind:'danger',visible:true,note:'Pleine : Ysolde passe le gué et disparaît.'}},
   {do:'worldTime',values:{year:1492,month:3,day:12,hour:22,minute:0}}]};
 return template;}

// ---------- T3 : La Mine des Échos ----------
function t3(){
 const templates=[tpl('t3kobold','kobold'),tpl('t3spider','araignee-geante'),{...tpl('t3grisk','kobold'),id:'tpl-'+pad('t3grisk',11),name:'Grisk, chef kobold',hpMax:12,ac:13,notes:'Chef de la tribu. Préfère négocier : les araignées ont tué la moitié des siens.',visibility:'hidden'}];
 const encounters=[
  enc('t3kobolds','Kobolds des wagonnets','Quatre kobolds montent la garde. Tactique de meute : avantage s’ils sont à deux sur une cible. Ils fuient si deux tombent.',[['t3kobold',4]]),
  enc('t3spiders','Le nid des araignées','Deux araignées géantes au plafond. Elles lancent leur toile puis mordent (poison). Utilisez l’ajustement des monstres si le groupe est affaibli.',[['t3spider',2]]),
  enc('t3grisk','Grisk et sa garde','Seulement si les héros attaquent les kobolds de la salle du brasero.',[['t3grisk',1],['t3kobold',2]])];
 const places=[
  ['Valbrune','Village de mineurs au pied des monts Gris. La mine d’argent a fermé il y a dix ans.','Les villageois entendent des « échos » la nuit : des kobolds chassés par des araignées.','Monts Gris','shared'],
  ['La mine des Échos','Ancienne mine d’argent, à une journée de marche de Valbrune. Galeries obscures, rails rouillés.','Les kobolds occupent la salle du brasero ; les araignées, la salle du fond, avec le coffre du dernier contremaître.','Monts Gris','shared']
 ].map((x,i)=>entry('t3pl',i,x));
 const npcs=[
  ['Maîtresse Héloïse Brac','Bourgmestre de Valbrune, ancienne mineuse, voix de rocaille.','Offre 80 po pour faire cesser les « échos ». Elle ignore que ce sont des kobolds.','Valbrune','shared',{attitude:'amical'}],
  ['Grisk','Chef kobold, petit, couvert de cicatrices, parle un commun hésitant.','Prêt à quitter la mine si on le débarrasse des araignées. Il sait où est le coffre du contremaître.','Mine des Échos','private',{attitude:'mefiant'}]
 ].map((x,i)=>entry('t3npc',i,x));
 const quests=[{...entry('t3q',0,['Les échos de la mine','Des bruits étranges montent de la vieille mine d’argent. La bourgmestre de Valbrune offre 80 po pour en trouver la cause.','Kobolds chassés par deux araignées géantes. Solution pacifique possible avec Grisk.','Monts Gris','shared']),status:'active',
  objectives:[['Rejoindre la mine (un jour de marche)',false],['Explorer les galeries',false],['Régler le problème des kobolds',false],['Vaincre les araignées',false],['Retrouver le coffre du contremaître',true]].map(([text,secret],i)=>({id:'obj-t3q'+i+'0000',text,secret}))}];
 const ref={places,npcs,quests,encounters};
 const link=(type,i)=>({type,id:type==='encounters'?encounters[i].id:ref[type][i].id});
 const scenes=[
  ['La route des monts Gris','Une journée de marche jusqu’à la mine.','Le sentier grimpe entre les sapins, puis entre les rochers. Le vent descend des sommets et sent déjà la neige. Au soir, une bouche noire s’ouvre dans la montagne, entourée de rails tordus.','Démarrez un voyage (onglet Voyage) vers la mine, réglez l’ordre de marche, avancez de 8 heures, décomptez une ration. Une rencontre en route est inutile : gardez le temps pour la mine.',[['places',0],['quests',0]]],
  ['Dans le noir','Entrée dans la mine : obscurité, torches, vision.','La lumière du jour s’arrête au bout de trois pas. Au-delà, le noir est total. Quelque part devant, un caillou roule… puis un petit rire aigu.','Ouvrez la carte « Mine des Échos » et cliquez sur « Partager la carte ». La vision est déjà activée et la mine est sombre. Les joueurs allument une torche (suivi des lumières) ; le nain et l’elfe voient dans le noir. Déplacez les jetons case par case : le brouillard se lève tout seul.',[['places',1]]],
  ['La salle des wagonnets','Quatre kobolds montent la garde.','Un wagonnet renversé, des caisses, et quatre petites créatures écailleuses qui pointent des lances vers vous en sifflant.','Rencontre « Kobolds des wagonnets ». Ils fuient si deux tombent et vont prévenir Grisk. Ensuite, proposez un repos court (dés de vie, Restauration arcanique).',[['encounters',0]]],
  ['Le puits','Un piège dans le couloir.','Le couloir se rétrécit. Les rails passent au-dessus d’un trou masqué par des planches pourries.','Repère piège « Puits masqué » : Sagesse (Perception) DD 13 pour le repérer, sinon sauvegarde de Dextérité DD 12 ou chute de 3 m (1d6 contondant).',[]],
  ['La salle du brasero','Grisk et la négociation.','Un brasero éclaire une salle haute. Une dizaine de kobolds se serrent autour, armés de pioches. Le plus grand s’avance et lève une griffe : « Pas tuer ! Parler ! »','Grisk propose un marché : la mine aux héros s’ils tuent les araignées. Persuasion DD 12 pour obtenir en plus l’emplacement du coffre. Combat facultatif « Grisk et sa garde ».',[['npcs',1],['encounters',2]]],
  ['Le nid','Deux araignées géantes et le coffre.','Des toiles épaisses comme des voiles couvrent la salle. Des cocons pendent du plafond. Tout au fond, un coffre cerclé de fer. Quelque chose bouge au-dessus de vos têtes.','Rencontre « Le nid des araignées ». La magicienne peut lancer Toile ou Rayon ardent : montrez la concentration. Ensuite, ouvrez le coffre (repère « Coffre du contremaître ») et regardez ensemble les graphiques de la séance.',[['encounters',1]]]
 ].map(([title,summary,readAloud,gmNotes,links],i)=>({id:'sc-t3sc'+i+'00000',title,summary,readAloud,gmNotes,status:'planned',visibility:'private',links:links.map(([t,k])=>link(t,k))}));
 const handouts=[{id:'doc-t3carnet000',title:'Carnet du contremaître',text:'Dernière note, il y a dix ans :\n\n« Le filon s’épuise. On ferme demain. J’ai rangé la paie des gars dans le coffre du fond, en attendant le chariot. Une drôle de dame elfe est passée acheter un vieux grimoire trouvé dans la galerie 3. Elle a payé en argent neuf. »'}];
 const clues=[{id:'clue-t3grimoire',title:'La dame elfe et le grimoire',text:'Le contremaître a vendu un grimoire trouvé dans la mine à une elfe, il y a dix ans.',gmNote:'Lien avec l’objectif d’Isaure : le grimoire de son maître est passé par ici.',tag:'objet'}];
 const MAP='Mine des Échos';
 const maps=[mapEntry('mine',MAP,'Galeries de la vieille mine. Sombre : vision et brouillard actifs. Une case = 1,5 m.',[
  ['Entrée','Arrivée depuis la route.',0.8,8,'place','shared'],['Salle des wagonnets','Quatre kobolds.',9,6.5,'monster'],['Puits masqué','Piège : Perception DD 13, sauvegarde Dex DD 12, chute 1d6.',14.5,8.2,'trap'],['Salle du brasero','Grisk et sa tribu.',20,4,'npc'],['Le nid','Deux araignées géantes.',20.5,12,'monster'],['Coffre du contremaître','Paie des mineurs et carnet.',22,13.8,'chest']])];
 const template=base('Test 3 — La Mine des Échos','Campagne de test pour 4 joueurs débutants, niveau 3, environ 2 h. Exploration : voyage et rations, ordre de marche, obscurité et lumières, brouillard, piège, repos court, sorts et concentration, négociation, ajustement des monstres, graphiques.',
  {places,quests,npcs},scenes,templates,encounters,[],handouts,clues,[],[],maps);
 template.test={code:'t3',level:3,minutes:120,
  setup:[walls(MAP,'mine'),pcTokens(MAP,'mine',[[1,7.6],[1.9,7.6],[1,8.5],[1.9,8.5]]),
   {do:'vision',map:MAP,values:{enabled:true,light:'dark',range:18}},
   {do:'trap',map:MAP,marker:'Puits masqué',values:{ref:'Fosses',state:'hidden',detectDc:13,saveDc:12,effect:'Chute de 3 m : 1d6 contondant. Sauvegarde de Dextérité DD 12 pour se rattraper au bord.'}},
   {do:'loot',map:MAP,marker:'Coffre du contremaître',values:[{name:'Lingot d’argent',category:'treasure',quantity:3,weight:1,description:'Vaut 25 po pièce.'},{name:'Potion de soins',category:'potion',quantity:2,weight:0.25,description:'Rend 2d4+2 PV.'},{name:'Carnet du contremaître',category:'other',quantity:1,weight:0.5,description:'Voir le document du même nom.'}]},
   {do:'clock',values:{label:'Les kobolds donnent l’alerte',segments:4,kind:'danger',visible:false,note:'Pleine : Grisk et sa garde attendent les héros, armes en main.'}},
   {do:'relation',npc:'Maîtresse Héloïse Brac',pc:'Frère Aubin',kind:'ami',note:'Elle a nourri Aubin tout un hiver.'}]};
 return template;}

function base(title,notes,planner,scenes,templates,encounters,items,handouts,clues,loot,tables,maps){
 return {format:'chroniques-modele-campagne',version:1,exportedAt:'2026-12-12T00:00:00.000Z',title,edition:'',adventure:{lang:'fr',notes:notes+' Texte original pour Chroniques ; créatures du SRD 5.1 (CC BY 4.0).'},
  planner:{places:planner.places||[],quests:planner.quests||[],npcs:planner.npcs||[],factions:planner.factions||[],treasures:[],sessions:[],journal:[]},scenes,templates,encounters,items,handouts,clues,shops:[],loot,tables,houseRules:[],maps};}

const FILES={t1:'t1-coffre-du-capitaine.json',t2:'t2-relais-du-gue-noir.json',t3:'t3-mine-des-echos.json'};
function buildAll(){return [t1(),t2(),t3()].map(t=>{t.test.pregens=HEROES.map(h=>pregen(h,t.test.level));return t;});}
if(require.main===module){fs.mkdirSync(OUT,{recursive:true});
 for(const t of buildAll()){const file=path.join(OUT,FILES[t.test.code]);fs.writeFileSync(file,JSON.stringify(t)+'\n');console.log('Écrit :',path.relative(ROOT,file),(fs.statSync(file).size/1024).toFixed(0)+' Ko');}}
module.exports={buildAll,FILES,HEROES,wallsOf};
