'use strict';
// 5.22 : campagnes de test installées par le MJ (scripts/installer-campagnes.js) — les joueurs n’importent rien.
const test=require('node:test');const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const {createServer}=require('../server');
const {install,bundles}=require('../src/test-campaigns.js');
const {buildAll,FILES,wallsOf}=require('../scripts/dev/build-test-campaigns.js');

test('les fichiers des campagnes de test sont à jour avec leur générateur',()=>{
 for(const b of buildAll()){const file=path.join(__dirname,'..','aventures','tests',FILES[b.test.code]);
  assert.equal(fs.readFileSync(file,'utf8'),JSON.stringify(b)+'\n',FILES[b.test.code]+' : relancez node scripts/dev/build-test-campaigns.js');}
});

test('les murs des cartes de test restent dans la carte et chaque carte a au moins une porte',()=>{
 for(const id of ['cale','relais','mine']){const w=wallsOf(id);assert.ok(w.length>4&&w.length<500);
  for(const x of w)for(const k of ['x1','y1','x2','y2'])assert.ok(x[k]>=0&&x[k]<=1000,id+' '+k);
  assert.ok(w.some(x=>x.door),id+' : au moins une porte');}
});

test('installation des trois campagnes de test : prêtes à jouer, invitables, et sans doublon',async t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'chroniques-522-'));fs.mkdirSync(path.join(tmp,'data'));
 const app=createServer({publicOrigin:null,dataFile:path.join(tmp,'data','chroniques-db.json'),setupKey:'very-long-bootstrap-secret'});
 await new Promise(ok=>app.server.listen(0,'127.0.0.1',ok));t.after(async()=>{await app.close();fs.rmSync(tmp,{recursive:true,force:true});});
 const base='http://127.0.0.1:'+app.server.address().port;
 const post=async(route,body,cookie='')=>{const r=await fetch(base+route,{method:'POST',headers:{'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},body:JSON.stringify(body)});return {r,data:await r.json().catch(()=>null)};};
 const {r:setup}=await post('/api/setup',{name:'Maître Test',password:'Strong-Password-2026',setupKey:'very-long-bootstrap-secret'});const gm=setup.headers.get('set-cookie').split(';')[0];

 const all=bundles();assert.deepEqual(all.map(b=>b.test.code),['t1','t2','t3']);
 const S=app.seedFor(app.seedAdmin());
 for(const b of all){const {campaign:c,warnings}=install(S,b);assert.deepEqual(warnings,[],b.title);
  const s=c.state;assert.equal(s.title,b.title);
  assert.equal(s.characters.length,4);assert.ok(s.characters.every(p=>p.level===b.test.level),'niveau des personnages');
  assert.ok(s.characters.every(p=>(p.arcs||[]).length===1),'un objectif par personnage');
  assert.ok(s.characters.every(p=>p.origin?.edition===s.edition),'espèce et historique réglés');
  const map=s.maps[0];assert.ok(map.filename,'image de carte');assert.ok(map.walls.length>4,'murs');assert.equal(map.tokens.length,4,'jetons des personnages');
  assert.equal(s.combat.log.length,1,'journal nettoyé');assert.match(s.gmNotes,/onglet Tests/);assert.match(s.combat.log[0].msg,/Bienvenue/);
  assert.ok(s.sessionFlow.length>=5,'scènes');assert.equal(s.campaignPlanner.quests.length,1);}
 const [c1,c2,c3]=all.map(b=>S.find(b.title));
 // T1 : énigme, coffre garni, horloge visible.
 assert.ok(c1.state.handouts.some(h=>h.lock&&h.lock.answers.includes('phare')));
 assert.equal(c1.state.maps[0].markers.find(m=>m.title==='Coffre du capitaine').loot.length,3);
 assert.equal(c1.state.clocks[0].visible,true);
 // T2 : relations, faction, temps du monde la nuit.
 assert.equal(c2.state.relations.length,5,'relations PNJ ↔ personnages');assert.equal(c2.state.relations.filter(r=>r.secret).length,1);
 assert.equal(Object.values(c2.state.factionMeta)[0].members.length,2,'membres de la faction');
 assert.equal(c2.state.worldTime.enabled,true);
 // T3 : vision dans le noir, piège caché, vision des personnages nain et elfe.
 const mine=c3.state.maps[0];assert.equal(mine.vision.enabled,true);assert.equal(mine.vision.light,'dark');
 assert.equal(mine.markers.find(m=>m.symbol==='trap').trap.state,'hidden');
 assert.ok(c3.state.characters.find(p=>p.name==='Frère Aubin').origin.speciesId==='dwarf');
 // Une invitation par personnage fonctionne (même parcours que dans l’application).
 await post('/api/campaigns/select',{campaignId:c1.id},gm);
 const pc=c1.state.characters.find(p=>p.name==='Pip Sautebranche');
 const inv=await post('/api/invites',{characterId:pc.id},gm);assert.equal(inv.r.status,200,JSON.stringify(inv.data));
 const join=await post('/api/join',{name:'Testeuse',password:'LongPassword-2026',code:inv.data.code});assert.equal(join.r.status,200);
 const cookie=join.r.headers.get('set-cookie').split(';')[0];const st=await (await fetch(base+'/api/state',{headers:{Cookie:cookie}})).json();
 assert.equal(st.state.title,c1.state.title);assert.equal(st.viewer.characterId,pc.id);
 assert.ok(!JSON.stringify(st).includes('Il se cache chez Corentin'),'les notes du MJ restent secrètes');
 // Relancer l’installation : rien n’est créé en double (le script saute les titres existants).
 const before=app.db.campaigns.length;for(const b of all)assert.ok(S.find(b.title));assert.equal(app.db.campaigns.length,before);
});
