// ——— 25 · Onglet Tests (5.23) : faire essayer Chroniques à des joueurs débutants ———
// Les trois campagnes de test s’installent d’ici, au nom du MJ connecté ; le guide de l’organisateur et la page des
// joueurs sont dans l’onglet, pour un MJ qui n’a pas accès au serveur. Masquable par l’administrateur.
const TG=(typeof window!=='undefined'&&window.ChroniquesTestGuide)||null;
let testsData=null,testsBusy='',testsGmInvite=null,testsLoading=false,testsMgmtAsked=false;
function testsVisible(){return !!TG&&viewer?.testsTab!==false&&!viewer?.tableMode&&viewer?.accessRole==='gm';}
async function loadTests(){if(testsLoading)return;testsLoading=true;try{testsData=await api('test-campaigns');}catch(e){testsData={error:e.message,tests:[]};}testsLoading=false;if(page==='tests')render();}
function testsCurrent(){return (testsData?.tests||[]).find(t=>(t.installed||[]).some(c=>c.id===viewer?.campaignId))||null;}
function testsStepAction(kind){const cur=testsCurrent();
 if(kind==='install')return cur?`<p class="tests-here">Déjà fait : « ${esc(state.title)} » est ouverte. Passez à l’étape suivante.</p>`:'';
 if(kind==='gm'){if(!cur)return `<p class="muted small">Ouvrez d’abord une campagne de test.</p>`;
  if(!viewer?.isOwner)return `<p class="muted small">Vous êtes MJ de cette campagne : rien à faire ici.</p>`;
  const guests=(management?.roleAssignments||[]).filter(m=>m.role==='gm'&&!m.isOwner&&!m.characterId);
  return `<div class="btn-group"><button type="button" class="btn btn-secondary" data-task="tests-gm-invite" ${testsBusy?'disabled':''}>Créer une invitation de MJ</button></div>
   ${testsGmInvite?inviteCard(testsGmInvite):''}
   ${guests.length?`<p class="small">MJ invités sur cette campagne : ${guests.map(g=>`<span class="tests-guest">${esc(g.name)} <button type="button" class="text-button" data-task="tests-gm-remove:${attr(g.userId)}">Retirer</button></span>`).join(' ')}</p>`:''}`;}
 if(kind==='invites'){if(!cur)return `<p class="muted small">Ouvrez d’abord une campagne de test.</p>`;
  const pcs=(inviteResults||[]).filter(r=>r.characterId);
  return `<div class="btn-group"><button type="button" class="btn btn-secondary" data-task="invite-all">Créer les invitations des joueurs</button><button type="button" class="text-button" data-nav="campaign">Voir toutes les invitations</button></div>${pcs.length?`<div class="tests-invites">${pcs.map(r=>inviteCard(r)).join('')}</div>`:''}`;}
 if(kind==='player')return `<div class="btn-group"><button type="button" class="btn btn-secondary" data-task="tests-copy-player">Copier la page des joueurs</button></div>`;
 return '';}
function testsCard(t){const g=TG.test(t.code)||{steps:[],learn:''};const here=(t.installed||[]).find(c=>c.id===viewer?.campaignId);
 const others=(t.installed||[]).filter(c=>c.id!==viewer?.campaignId);
 return `<article class="panel tests-card ${here?'tests-card-here':''}" id="test-${attr(t.code)}"><div class="panel-top"><h3>${esc(t.title)}</h3><span class="mini-pill">Niveau ${t.level} · environ ${t.minutes} min</span></div>
  <p>${esc(g.learn)}</p>
  ${here?`<p class="tests-here" role="status">C’est la campagne ouverte en ce moment.</p>`:''}
  <div class="btn-group">${others.map(c=>`<button type="button" class="btn btn-secondary" data-task="tests-open:${attr(c.id)}">Ouvrir « ${esc(c.title)} »</button>`).join('')}
   <button type="button" class="btn ${t.installed?.length?'btn-secondary':'btn-primary'}" data-task="tests-install:${attr(t.code)}" ${testsBusy?'disabled':''}>${testsBusy===t.code?'Installation…':t.installed?.length?'Installer une copie neuve':'Installer'}</button></div>
  <details class="tests-details" ${here?'open':''}><summary>Déroulé minute par minute</summary>
   <table class="admin-table tests-steps"><thead><tr><th scope="col">Temps</th><th scope="col">Scène</th><th scope="col">À faire et à montrer</th></tr></thead><tbody>${g.steps.map(([tm,sc,todo])=>`<tr><td>${esc(tm)}</td><td>${esc(sc)}</td><td>${esc(todo)}</td></tr>`).join('')}</tbody></table></details>
  ${g.solution?`<details class="tests-details"><summary>Solutions (pour le MJ seulement)</summary><p>${esc(g.solution)}</p></details>`:''}
 </article>`;}
function testsPlayerPage(){return TG.PLAYER.map(([h,kind,ps])=>`<h4>${esc(h)}</h4>${kind==='list'?`<ul>${ps.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:kind==='steps'?`<ol>${ps.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>`:ps.map(p=>`<p>${esc(p)}</p>`).join('')}`).join('');}
function testsPage(){
 if(!TG)return `${heading('','Tests avec des joueurs','Module indisponible.')}`;
 if(!testsVisible())return `${heading('','Tests avec des joueurs','')}<section class="panel"><p class="muted">${viewer?.testsTab===false?'L’administrateur de ce serveur a masqué cet onglet.':'Réservé au MJ de la campagne ouverte.'}</p></section>`;
 if(!testsData){loadTests();return `${heading('','Tests avec des joueurs',TG.INTRO)}<section class="panel"><p class="muted" role="status">Chargement…</p></section>`;}
 if(viewer?.isOwner&&!management&&!testsMgmtAsked&&testsCurrent()){testsMgmtAsked=true;fetchManagement();}
 const tests=testsData.tests||[];
 return `${heading('','Tests avec des joueurs',TG.INTRO)}
 ${testsData.error?`<section class="panel"><p class="muted">${esc(testsData.error)}</p></section>`:''}
 <section class="panel"><h3>Préparer la séance</h3><ol class="tests-before">${TG.BEFORE.map(([title,text,kind])=>`<li><strong>${esc(title)}</strong><p>${esc(text)}</p>${kind?testsStepAction(kind):''}</li>`).join('')}</ol></section>
 <section class="tests-grid" aria-label="Les trois campagnes de test">${tests.map(testsCard).join('')||'<p class="muted">Aucune campagne de test sur ce serveur (dossier aventures/tests absent).</p>'}</section>
 <section class="panel"><h3>Les héros</h3><p class="muted small">Les mêmes quatre personnages, un niveau plus haut d’un test à l’autre. Chacun a un objectif personnel (onglet Historique de la fiche).</p>
  <table class="admin-table"><tbody>${TG.HEROES.map(([n,w,d])=>`<tr><th scope="row">${esc(n)}</th><td>${esc(w)}</td><td>${esc(d)}</td></tr>`).join('')}</tbody></table></section>
 <section class="panel"><h3>Après la séance</h3><ul>${TG.AFTER.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p><strong>Cinq questions à poser à voix haute (2 minutes)</strong></p><ol>${TG.QUESTIONS.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></section>
 <section class="panel"><div class="panel-top"><h3>Page à envoyer aux joueurs</h3><button type="button" class="btn btn-secondary" data-task="tests-copy-player">Copier</button></div><p class="muted small">Sans aucune solution : vous pouvez la transmettre telle quelle.</p><div class="tests-player">${testsPlayerPage()}</div></section>`;}
function testsGmMessage(r){return `Bonjour ! Je t’invite à mener une partie de test de Chroniques (« ${state.title} »), en tant que MJ.\n\n1. Ouvre ce lien : ${inviteLink(r.code)}\n   (le code d’invitation est déjà rempli)\n2. Choisis ton identifiant et ton mot de passe (12 caractères minimum).\n3. Ouvre l’onglet Tests (menu Préparation) : tout le déroulé y est, avec les invitations des joueurs.\n\nTu as déjà un compte ? Connecte-toi d’abord, puis ouvre le lien.\nLe lien est valable 24 h et ne sert qu’une seule fois. Code de secours : ${r.code}`;}
// Changer de campagne sans quitter l’onglet Tests (changeTable ramène au tableau de bord).
async function testsSwitched(){if(events){events.close();events=null;}management=null;testsMgmtAsked=false;inviteResult=null;inviteResults=[];testsGmInvite=null;modal='';await refresh();connectEvents();page='tests';testsData=null;render();returnToTop();}
async function testsTask(task){
 if(task.startsWith('tests-install:')){const code=task.slice(14);if(testsBusy)return;testsBusy=code;render();
  try{const r=await api('test-campaigns/install','POST',{code});testsBusy='';toast(r.warnings?.length?`« ${r.title} » est installée et ouverte. Points à vérifier : ${r.warnings.length}.`:`« ${r.title} » est installée et ouverte.`);await testsSwitched();}catch(e){testsBusy='';render();toast(e.message,true);}return;}
 if(task.startsWith('tests-open:')){try{await api('campaigns/select','POST',{campaignId:task.slice(11)});await testsSwitched();}catch(e){toast(e.message,true);}return;}
 if(task==='tests-gm-invite'){testsBusy='gm';render();try{const r=await api('invites/gm','POST',{});testsGmInvite={...r,characterName:'MJ invité'};inviteResults=[...(inviteResults||[]).filter(x=>x.role!=='gm'),testsGmInvite];await fetchManagement();toast('Invitation de MJ prête : envoyez le lien.');}catch(e){toast(e.message,true);}testsBusy='';render();return;}
 if(task.startsWith('tests-gm-remove:')){try{await api('member/remove','POST',{userId:task.slice(16)});await fetchManagement();render();toast('MJ invité retiré de cette campagne.');}catch(e){toast(e.message,true);}return;}
 if(task==='tests-copy-player'){const text=TG.playerText();try{await navigator.clipboard.writeText(text);toast('Page des joueurs copiée : collez-la dans votre message.');}catch{toast('Copie impossible ici : sélectionnez le texte de la page à la main.',true);}return;}
 if(task==='tests-tab-toggle'){try{const r=await api('admin/tests-tab','POST',{visible:viewer?.testsTab===false});viewer.testsTab=r.visible;render();toast(r.visible?'Onglet Tests affiché pour les MJ.':'Onglet Tests masqué pour tous.');}catch(e){toast(e.message,true);}return;}}
function testsAdminPanel(){if(!TG)return '';const on=viewer?.testsTab!==false;
 return `<section class="panel"><div class="panel-top"><h3>Onglet Tests</h3><span class="mini-pill">${on?'Affiché':'Masqué'}</span></div><p class="muted small">Installation des campagnes de test et guide pour faire essayer Chroniques à des joueurs débutants (menu Préparation, MJ seulement). Masquez-le quand vous n’en avez plus besoin : les campagnes déjà installées restent.</p><div class="btn-group"><button type="button" class="btn btn-secondary" data-task="tests-tab-toggle">${on?'Masquer l’onglet Tests':'Afficher l’onglet Tests'}</button></div></section>`;}
