#!/usr/bin/env node
'use strict';
/* Chroniques — installe les campagnes de test (5.22) dans la base du MJ, prêtes à jouer.
   Les joueurs n’importent rien : le MJ lance ce script une fois (Chroniques ARRÊTÉ), redémarre Chroniques
   et envoie les invitations depuis l’application.
   Usage : node scripts/installer-campagnes.js [--data chemin/vers/chroniques-db.json] [--only t1,t2,t3] [--suffixe "groupe B"]
   --suffixe installe une nouvelle copie (titre « Test 1 — … · groupe B ») pour rejouer un test avec d’autres joueurs.
   Écrit uniquement par les chemins normaux du serveur (import de modèle, import de personnage, actions du MJ). */
const fs=require('node:fs'),path=require('node:path'),net=require('node:net');
const ROOT=path.join(__dirname,'..');
const DIR=path.join(ROOT,'aventures','tests');

function args(argv){const o={data:null,only:null,suffix:'',port:Number(process.env.PORT||8080),skipPortCheck:false};
 for(let i=0;i<argv.length;i++){const a=argv[i];if(a==='--data')o.data=argv[++i];else if(a==='--only')o.only=String(argv[++i]||'').split(',').map(s=>s.trim()).filter(Boolean);else if(a==='--suffixe')o.suffix=String(argv[++i]||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,30);else if(a==='--port')o.port=Number(argv[++i]);else if(a==='--sans-verif-port')o.skipPortCheck=true;else throw new Error('Option inconnue : '+a);}
 return o;}
// Chroniques en marche écraserait nos écritures avec sa propre copie de la base : on refuse.
function portBusy(port){return new Promise(res=>{const s=net.connect({host:'127.0.0.1',port});s.setTimeout(800);s.on('connect',()=>{s.destroy();res(true);});s.on('timeout',()=>{s.destroy();res(false);});s.on('error',()=>res(false));});}
function stamp(){const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;}

function install(app,bundle,log=console.log){const S=app.seed;const t=bundle.test;const warnings=[];
 const c=S.createCampaign(bundle.title);
 const res=S.importTemplate(c,bundle);
 S.act(c,'gmNotes',{value:`Campagne de test (${t.minutes} min, niveau ${t.level}). Déroulé, solutions et ce qu’il faut montrer : aventures/tests/GUIDE_ORGANISATEUR.md. Les scènes sont dans Préparer la séance.`});for(const w of res.skipped||[])warnings.push('Modèle : '+w);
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

function bundles(only){const files=fs.readdirSync(DIR).filter(f=>/^t\d-.*\.json$/.test(f)).sort();
 return files.map(f=>JSON.parse(fs.readFileSync(path.join(DIR,f),'utf8'))).filter(b=>!only||only.includes(b.test?.code));}

async function main(){let o;try{o=args(process.argv.slice(2));}catch(e){console.error(e.message);process.exit(2);}
 const dataFile=o.data?path.resolve(o.data):path.join(ROOT,'data','chroniques-db.json');
 console.log('\nChroniques — installation des campagnes de test\n');
 if(!o.skipPortCheck&&await portBusy(o.port)){console.error(`Chroniques semble démarré (port ${o.port} occupé).\nFermez d’abord la fenêtre de Chroniques, puis relancez ce script.`);process.exit(1);}
 if(!fs.existsSync(dataFile)){console.error('Base introuvable : '+dataFile+'\nDémarrez Chroniques une première fois et créez le compte MJ, puis relancez ce script.');process.exit(1);}
 // Copie de sécurité avant toute écriture.
 const backupDir=path.join(path.dirname(dataFile),'..','backups');fs.mkdirSync(backupDir,{recursive:true});
 const backup=path.join(backupDir,'chroniques-backup-avant-campagnes-test-'+stamp()+'.json');fs.copyFileSync(dataFile,backup);
 console.log('Copie de sécurité : '+backup);
 const {createServer}=require(path.join(ROOT,'server.js'));const app=createServer({dataFile});
 let failed=false;
 try{if(!app.seed.admin())throw new Error('Aucun compte MJ : terminez d’abord la première installation de Chroniques.');
  for(const b of bundles(o.only)){if(o.suffix)b.title+=' · '+o.suffix;
   if(app.seed.find(b.title)){console.log(`• « ${b.title} » existe déjà : ignorée.`);continue;}
   const {campaign,warnings}=install(app,b);
   console.log(`✓ « ${b.title} » installée : ${campaign.state.characters.length} personnages, ${(campaign.state.sessionFlow||[]).length} scènes, une carte.`);
   for(const w of warnings)console.log('   ⚠ '+w);}
 }catch(e){failed=true;console.error('\nÉchec : '+e.message+'\nLa base n’a pas été abîmée : la copie de sécurité est là si besoin.');}
 finally{try{await Promise.race([app.close?.(),new Promise(r=>setTimeout(r,3000))]);}catch{}}
 if(!failed)console.log(`\nÉtapes suivantes :
 1. Démarrez Chroniques (DEMARRER_CHRONIQUES).
 2. Connectez-vous en MJ, ouvrez « Mes campagnes » et passez sur la campagne de test.
 3. Même page, « Invitations des joueurs » : une invitation par personnage, un lien par joueur
    (valable 24 heures et une seule fois : faites-le le jour du test).
 4. Suivez le guide de l’organisateur : aventures/tests/GUIDE_ORGANISATEUR.md\n`);
 process.exit(failed?1:0);}

if(require.main===module)main();
module.exports={install,bundles};
