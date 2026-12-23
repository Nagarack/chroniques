'use strict';
/* Chroniques 5.23 — installation des campagnes de test (aventures/tests), partagée par le serveur
   (onglet Tests de l’application) et par scripts/installer-campagnes.js (ligne de commande, Chroniques arrêté).
   S = aide d’installation fournie par createServer (seedFor(compte)) : chaque écriture passe par les chemins
   normaux du serveur (import de modèle, import de personnage, actions du MJ). Côté serveur uniquement. */
const fs=require('node:fs'),path=require('node:path');
const DIR=path.join(__dirname,'..','aventures','tests');
let cache=null;
// Les trois modèles (~150 Ko) sont lus une fois, puis relus seulement si un fichier a changé.
function bundles(only,dir=DIR){let files=[];try{files=fs.readdirSync(dir).filter(f=>/^t\d-.*\.json$/.test(f)).sort();}catch{return [];}
 const key=dir+'|'+files.map(f=>{try{return f+':'+fs.statSync(path.join(dir,f)).mtimeMs;}catch{return f;}}).join(',');
 if(!cache||cache.key!==key)cache={key,list:files.map(f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')))};
 // Copie profonde : l’appelant peut changer le titre sans toucher au cache.
 return cache.list.filter(b=>!only||only.includes(b.test?.code)).map(b=>JSON.parse(JSON.stringify(b)));}
function summary(b){return {code:b.test.code,title:b.title,level:b.test.level,minutes:b.test.minutes,notes:String(b.adventure?.notes||'').replace(/ Texte original pour Chroniques.*$/,'')};}
function install(S,bundle){const t=bundle.test;const warnings=[];
 const c=S.createCampaign(bundle.title);
 let res;try{res=S.importTemplate(c,bundle);}catch(e){S.discard(c);throw e;}
 S.act(c,'gmNotes',{value:`Campagne de test (${t.minutes} min, niveau ${t.level}). Déroulé, solutions et ce qu’il faut montrer : onglet Tests (menu Préparation). Les scènes sont dans Préparer la séance.`});for(const w of res.skipped||[])warnings.push('Modèle : '+w);
 const find={
  map:title=>{const m=(c.state.maps||[]).find(x=>x.title===title);if(!m)throw new Error('Carte introuvable : '+title);return m;},
  marker:(m,title)=>{const p=(m.markers||[]).find(x=>x.title===title);if(!p)throw new Error('Repère introuvable : '+title);return p;},
  npc:title=>{const n=(c.state.campaignPlanner?.npcs||[]).find(x=>x.title===title);if(!n)throw new Error('PNJ introuvable : '+title);return n;},
  faction:title=>{const f=(c.state.campaignPlanner?.factions||[]).find(x=>x.title===title);if(!f)throw new Error('Faction introuvable : '+title);return f;},
  pc:name=>{const p=(c.state.characters||[]).find(x=>x.name===name);if(!p)throw new Error('Personnage introuvable : '+name);return p;}};
 const step=(label,fn)=>{try{fn();}catch(e){warnings.push(label+' : '+e.message);}};
 // Personnages prêts à jouer : import, espèce et historique (vision dans le noir…), objectif personnel.
 for(const p of t.pregens){step('Personnage '+p.data.character.name,()=>{
  S.act(c,'importPc',{data:p.data});const pc=c.state.characters[c.state.characters.length-1];
  step('Origine de '+pc.name,()=>S.act(c,'setOrigin',{id:pc.id,origin:{speciesId:p.origin.speciesId,variantId:p.origin.variantId||null,backgroundId:p.origin.backgroundId,baseScores:p.baseScores,distribution:'split',plus2:p.origin.plus2,plus1:p.origin.plus1}}));
  // setOrigin remplace l’espèce affichée ; on garde les PV et la CA prévus (l’origine ne les change pas en 2024).
  if(p.arc)step('Objectif de '+pc.name,()=>S.act(c,'arcAdd',{id:pc.id,values:p.arc}));});}
 for(const s of t.setup){const label=s.do+(s.map?' ('+s.map+')':'');step(label,()=>{
  switch(s.do){
   case 'walls':{const m=find.map(s.map);S.act(c,'mapWallsImport',{id:m.id,walls:s.walls});break;}
   case 'pcTokens':{const m=find.map(s.map);c.state.characters.forEach((pc,i)=>{const p=s.at[i%s.at.length];S.act(c,'mapTokenAdd',{id:m.id,values:{kind:'pc',refId:pc.id,x:p.x,y:p.y}});});break;}
   case 'vision':{const m=find.map(s.map);S.act(c,'mapVision',{id:m.id,values:s.values});break;}
   case 'trap':{const m=find.map(s.map);S.act(c,'mapTrapSet',{id:m.id,markerId:find.marker(m,s.marker).id,values:s.values});break;}
   case 'loot':{const m=find.map(s.map);const mk=find.marker(m,s.marker);for(const v of s.values)S.act(c,'mapLootAdd',{id:m.id,markerId:mk.id,values:v});break;}
   case 'clock':S.act(c,'clockAdd',{values:s.values});break;
   case 'relation':S.act(c,'relationAdd',{values:{npcId:find.npc(s.npc).id,pcId:find.pc(s.pc).id,kind:s.kind,note:s.note||'',secret:s.secret===true}});break;
   case 'faction':S.act(c,'factionMembers',{id:find.faction(s.faction).id,members:s.members.map(n=>find.npc(n).id)});break;
   case 'worldTime':S.act(c,'worldTimeEnable',{});S.act(c,'worldTimeSet',{values:s.values});break;
   default:throw new Error('étape inconnue');}});}
 S.finish(c,'Bienvenue dans « '+bundle.title.replace(/^Test \d — /,'').replace(/ · .*$/,'')+' ». Votre fiche est prête : attendez le signal du MJ.');
 return {campaign:c,warnings};}


module.exports={install,bundles,summary,DIR};
