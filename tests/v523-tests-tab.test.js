'use strict';
// 5.23 : onglet Tests — installation depuis l’application, MJ invité, masquage par l’administrateur.
const test=require('node:test');const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const {createServer}=require('../server');
const G=require('../src/test-guide.js');

test('guide de l’onglet Tests : un déroulé par campagne, page joueurs sans solution',()=>{
 assert.deepEqual(G.TESTS.map(t=>t.code),['t1','t2','t3']);
 for(const t of G.TESTS){assert.ok(t.steps.length>=6&&t.learn&&t.solution);for(const s of t.steps)assert.equal(s.length,3);}
 const txt=G.playerText();assert.match(txt,/d20/);
 for(const secret of ['phare','Ysolde','Corentin','Grisk'])assert.ok(!txt.includes(secret),'page joueurs sans « '+secret+' »');
 assert.ok(!/[<>]/.test(JSON.stringify(G)),'texte brut, sans HTML');
});

test('onglet Tests : installer, inviter un MJ sans personnage, inviter les joueurs, masquer',async t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'chroniques-523-'));fs.mkdirSync(path.join(tmp,'data'));
 const app=createServer({publicOrigin:null,dataFile:path.join(tmp,'data','chroniques-db.json'),setupKey:'very-long-bootstrap-secret'});
 await new Promise(ok=>app.server.listen(0,'127.0.0.1',ok));t.after(async()=>{await app.close();fs.rmSync(tmp,{recursive:true,force:true});});
 const base='http://127.0.0.1:'+app.server.address().port;
 const call=async(route,body,cookie='',method)=>{const r=await fetch(base+route,{method:method||(body?'POST':'GET'),headers:{'Content-Type':'application/json',...(cookie?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined});return {r,data:await r.json().catch(()=>null)};};
 const ck=r=>r.headers.get('set-cookie').split(';')[0];
 const setup=await call('/api/setup',{name:'Maître Test',password:'Strong-Password-2026',setupKey:'very-long-bootstrap-secret'});const gm=ck(setup.r);
 let list=await call('/api/test-campaigns',null,gm);assert.equal(list.r.status,200);assert.equal(list.data.tests.length,3);assert.ok(list.data.tests.every(x=>!x.installed.length));
 // Installation depuis l’application : la campagne est créée au nom du MJ et devient la campagne active.
 const ins=await call('/api/test-campaigns/install',{code:'t2'},gm);assert.equal(ins.r.status,200,JSON.stringify(ins.data));assert.deepEqual(ins.data.warnings,[]);
 let st=(await call('/api/state',null,gm)).data;assert.equal(st.state.title,'Test 2 — Une nuit au relais du Gué-Noir');assert.equal(st.viewer.role,'gm');assert.equal(st.viewer.testsTab,true);assert.equal(st.state.characters.length,4);
 const again=await call('/api/test-campaigns/install',{code:'t2'},gm);assert.equal(again.data.title,'Test 2 — Une nuit au relais du Gué-Noir · copie 2');
 list=await call('/api/test-campaigns',null,gm);assert.equal(list.data.tests.find(x=>x.code==='t2').installed.length,2);
 assert.equal((await call('/api/test-campaigns/install',{code:'t9'},gm)).r.status,400);
 // Revenir sur la première copie, puis inviter un MJ invité (sans personnage).
 await call('/api/campaigns/select',{campaignId:ins.data.id},gm);
 const inv=await call('/api/invites/gm',{campaignId:ins.data.id},gm);assert.equal(inv.r.status,200,JSON.stringify(inv.data));assert.equal(inv.data.role,'gm');
 const mg=(await call('/api/management',null,gm)).data;assert.ok(mg.invites.some(i=>i.role==='gm'&&i.characterName==='MJ invité'));
 const join=await call('/api/join',{name:'Autre MJ',password:'LongPassword-2026',code:inv.data.code});assert.equal(join.r.status,200,JSON.stringify(join.data));const other=ck(join.r);
 st=(await call('/api/state',null,other)).data;assert.equal(st.viewer.role,'gm');assert.equal(st.viewer.isOwner,false);assert.equal(st.state.characters.length,4);
 assert.ok(JSON.stringify(st).includes('COUPABLE'),'le MJ invité voit les notes du MJ');
 // Le MJ invité crée les invitations des joueurs, mais ne peut pas inviter un autre MJ.
 const all=await call('/api/invites/all',{campaignId:ins.data.id},other);assert.equal(all.r.status,200);assert.equal(all.data.invites.length,4);
 assert.equal((await call('/api/invites/gm',{campaignId:ins.data.id},other)).r.status,403);
 const pjoin=await call('/api/join',{name:'Joueuse Pip',password:'LongPassword-2026',code:all.data.invites.find(i=>i.characterName==='Pip Sautebranche').code});assert.equal(pjoin.r.status,200);
 const pst=(await call('/api/state',null,ck(pjoin.r))).data;assert.equal(pst.viewer.role,'player');assert.ok(!JSON.stringify(pst).includes('COUPABLE'));
 assert.equal((await call('/api/test-campaigns/install',{code:'t1'},ck(pjoin.r))).r.status,200,'tout compte peut créer ses propres campagnes, comme « Nouvelle campagne »');
 // Le propriétaire retire le MJ invité ; il ne peut pas se retirer lui-même.
 const ownerId=app.db.campaigns.find(c=>c.id===ins.data.id).ownerId;const otherId=app.db.users.find(u=>u.name==='Autre MJ').id;
 assert.equal((await call('/api/member/remove',{userId:ownerId,campaignId:ins.data.id},gm)).r.status,400);
 assert.equal((await call('/api/member/remove',{userId:otherId,campaignId:ins.data.id},gm)).r.status,200);
 assert.ok(!app.db.campaigns.find(c=>c.id===ins.data.id).members.some(m=>m.userId===otherId));
 // Masquage par l’administrateur : plus d’installation, l’indicateur passe aux clients.
 assert.equal((await call('/api/admin/tests-tab',{visible:false},ck(pjoin.r))).r.status,403);
 assert.equal((await call('/api/admin/tests-tab',{visible:false},gm)).r.status,200);
 st=(await call('/api/state',null,gm)).data;assert.equal(st.viewer.testsTab,false);
 assert.equal((await call('/api/test-campaigns/install',{code:'t1'},gm)).r.status,403);
 await call('/api/admin/tests-tab',{visible:true},gm);assert.equal((await call('/api/state',null,gm)).data.viewer.testsTab,true);
});
