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
const {install,bundles}=require(path.join(ROOT,'src','test-campaigns.js'));

function args(argv){const o={data:null,only:null,suffix:'',port:Number(process.env.PORT||8080),skipPortCheck:false};
 for(let i=0;i<argv.length;i++){const a=argv[i];if(a==='--data')o.data=argv[++i];else if(a==='--only')o.only=String(argv[++i]||'').split(',').map(s=>s.trim()).filter(Boolean);else if(a==='--suffixe')o.suffix=String(argv[++i]||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,30);else if(a==='--port')o.port=Number(argv[++i]);else if(a==='--sans-verif-port')o.skipPortCheck=true;else throw new Error('Option inconnue : '+a);}
 return o;}
// Chroniques en marche écraserait nos écritures avec sa propre copie de la base : on refuse.
function portBusy(port){return new Promise(res=>{const s=net.connect({host:'127.0.0.1',port});s.setTimeout(800);s.on('connect',()=>{s.destroy();res(true);});s.on('timeout',()=>{s.destroy();res(false);});s.on('error',()=>res(false));});}
function stamp(){const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;}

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
 try{const admin=app.seedAdmin();if(!admin)throw new Error('Aucun compte MJ : terminez d’abord la première installation de Chroniques.');const S=app.seedFor(admin);
  for(const b of bundles(o.only)){if(o.suffix)b.title+=' · '+o.suffix;
   if(S.find(b.title)){console.log(`• « ${b.title} » existe déjà : ignorée.`);continue;}
   const {campaign,warnings}=install(S,b);
   console.log(`✓ « ${b.title} » installée : ${campaign.state.characters.length} personnages, ${(campaign.state.sessionFlow||[]).length} scènes, une carte.`);
   for(const w of warnings)console.log('   ⚠ '+w);}
 }catch(e){failed=true;console.error('\nÉchec : '+e.message+'\nLa base n’a pas été abîmée : la copie de sécurité est là si besoin.');}
 finally{try{await Promise.race([app.close?.(),new Promise(r=>setTimeout(r,3000))]);}catch{}}
 if(!failed)console.log(`\nÉtapes suivantes :
 1. Démarrez Chroniques (DEMARRER_CHRONIQUES).
 2. Connectez-vous en MJ, ouvrez « Mes campagnes » et passez sur la campagne de test.
 3. Même page, « Invitations des joueurs » : une invitation par personnage, un lien par joueur
    (valable 24 heures et une seule fois : faites-le le jour du test).
 4. Déroulé et solutions : onglet Tests de l’application (menu Préparation).\n`);
 process.exit(failed?1:0);}

if(require.main===module)main();
module.exports={install,bundles};
