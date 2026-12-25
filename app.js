{
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=s=>esc(s).replace(/\^\(([^()]*)\)/g,'<sup>$1</sup>').replace(/\^([−-]?[\wⁿ]+)/g,'<sup>$1</sup>').replace(/(?<![\w,.\/;#&])(\d{1,4})\/(\d{1,4})(?![\w,.\/])/g,'<span class="fr"><span>$1</span><span>$2</span></span>').replace(/ (?=[?!:;€%])/g,'\u00a0');
const jour=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
let tI;const info=t=>{$('#info').textContent=t;clearTimeout(tI);tI=setTimeout(()=>$('#info').textContent='',4500)};
const IA={claude:['Claude','https://claude.ai/new'],gemini:['Gemini','https://gemini.google.com/app'],chatgpt:['ChatGPT','https://chatgpt.com/'],autre:['mon IA','']};

/* Mémoire du téléphone. lecons : textes. p : progression, r : rythme de la personne (voir rythme.js). */
const CLE='mon-cahier';let etat;
const lire=()=>{try{return JSON.parse(localStorage.getItem(CLE))}catch{return null}};
const sauver=()=>{try{localStorage.setItem(CLE,JSON.stringify(etat));return true}catch{info('Le téléphone refuse d’enregistrer. Fais une sauvegarde.');return false}};
const neuf=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
etat=lire()||{v:1,ia:'',lecons:[{id:'exemple',txt:EXEMPLE}],p:{}};
let cache={};const lecon=l=>cache[l.id]?.txt===l.txt?cache[l.id].L:(cache[l.id]={txt:l.txt,L:M.lecon(l.txt)}).L;
const cleP=(id,c)=>id+'/'+c,su=k=>(etat.p[k]?.j||0)>=7;
for(const k in etat.p){const p=etat.p[k];if(p.s===undefined)etat.p[k]={...R.neuf(),ok:p.ok||0,ko:p.ko||0,d:jour()}}
const rythme=()=>etat.r=etat.r||{...R.DEPART.moyen};
const fixe=i=>i.t==='x'&&!i.e.nbs.v.some(o=>o.a<o.b);
const noter=(i,ok)=>{etat.p[i.k]=R.noter(rythme(),etat.p[i.k]||R.neuf(),ok,jour,fixe(i));sauver()};
const items=l=>{const L=lecon(l),f=L.formules.map(f=>({t:'f',l:l.id,k:cleP(l.id,f.cle),f})),x=[...L.exos].sort((a,b)=>a.niv-b.niv).map(e=>({t:'x',l:l.id,k:cleP(l.id,e.cle),e})),q=[],pas=Math.max(1,Math.ceil(x.length/Math.max(1,f.length)));
  while(f.length||x.length){if(f.length)q.push(f.shift());q.push(...x.splice(0,f.length?pas:x.length))}return q};
const tous=()=>etat.lecons.flatMap(items),dus=()=>tous().filter(i=>P0(i.k)&&P0(i.k).d<=jour());

/* Séance. S.act : ce qui est en cours d'apprentissage, trois sujets au plus. Un nouveau n'arrive que lorsqu'un autre est assez solide. */
let S=null,cur=null,ecran={p:'accueil'},essaiL=null,photo=null;
const P0=k=>etat.p[k];
const choisir=()=>{
  const l=S.l?items(etat.lecons.find(z=>z.id===S.l)):tous(),mur=S.act.filter(a=>a.a<=S.n).sort((a,b)=>a.a-b.a)[0];if(mur)return mur.i;
  if(S.act.length<3){const libre=l.filter(i=>!S.act.some(a=>a.i.k===i.k)),com=new Set(tous().filter(i=>P0(i.k)).map(i=>i.l));
    const x=libre.find(i=>P0(i.k)&&P0(i.k).d<=jour()&&!(fixe(i)&&S.vus.filter(v=>v===i.k).length>2))||libre.find(i=>!P0(i.k)&&com.has(i.l))||libre.find(i=>!P0(i.k));if(x)return x}
  if(S.act.length)return S.act.sort((a,b)=>a.a-b.a)[0].i;
  if(!S.fini)return null;
  // Tout est fait : entraînement libre, en commençant par le moins solide.
  const c=l.filter(i=>!S.vus.slice(-Math.min(4,l.length-1)).includes(i.k)).sort((a,b)=>P0(a.k).j-P0(b.k).j);return c[Math.floor(Math.random()*Math.min(4,c.length))]};
const poser=i=>{S.n++;S.vus.push(i.k);cur={...i,vu:false};if(i.t==='x'){cur.x=M.tirage(i.e,!P0(i.k));cur.txt=''}else cur.voir=!P0(i.k);photo=null;aller('seance')};
const suivant=()=>{if(S.fini&&S.suite>=8){S.fini=false;S.suite=0;return aller('fini',{facile:true})}const i=choisir();if(i)return poser(i);aller('fini')};
const lancer=l=>{S={l,act:[],vus:[],n:0,rates:{},fini:false};if(!etat.r)return aller('depart');suivant()};
const reponse=ok=>{if(cur.note!==undefined)return;cur.note=ok;const i={t:cur.t,l:cur.l,k:cur.k,f:cur.f,e:cur.e};noter(i,ok);const p=P0(i.k);if(!ok&&cur.t==='x')p.e=[cur.x.enonce.slice(0,300),(cur.txt||'').trim().slice(0,300)];if(S.fini){S.suite=ok?(S.suite||0)+1:0}S.act=S.act.filter(a=>a.i.k!==i.k);S.rates[i.k]=ok?0:(S.rates[i.k]||0)+1;cur.bloque=S.rates[i.k]>=3;
  if(!p.j&&!(fixe(i)&&S.vus.filter(v=>v===i.k).length>2))S.act.push({i,a:S.n+R.ecart(p)})};
/* Ce que l'application remarque dans une leçon : trop facile, solide, ou bloqué. */
const conseil=id=>{const x=items(etat.lecons.find(l=>l.id===id)).filter(i=>t_x(i));if(!x.length||!x.some(i=>P0(i.k)))return null;
  const dur=x.find(i=>P0(i.k)&&!P0(i.k).j&&P0(i.k).ko>=4&&P0(i.k).ko>P0(i.k).ok);if(dur)return{g:'simple',k:dur.k,t:'« '+dur.e.nom+' » résiste. Des exercices plus simples peuvent t’y amener pas à pas.'};
  if(!x.every(i=>P0(i.k)?.j))return null;const ok=x.reduce((a,i)=>a+P0(i.k).ok,0),ko=x.reduce((a,i)=>a+P0(i.k).ko,0);
  return ko/(ok+ko)<.2?{g:'dur',k:'',t:'Tu réussis bien ces exercices. Refaire les mêmes va devenir trop facile.'}:{g:'autre',k:'',t:'Tu tiens ces exercices. Essaie la même notion posée autrement.'}};
const t_x=i=>i.t==='x';
const GENRES={dur:'Plus durs',autre:'Un peu différents',simple:'Plus simples, pas à pas'};
const nomL=id=>{const l=etat.lecons.find(z=>z.id===id);return l?lecon(l).titre:''};
const aller=(p,o={})=>{$('#info').textContent='';ecran={...o,p};if(p==='accueil'){S=null;cur=null}dessine();scrollTo(0,0)};
const haut=(t='',a='accueil')=>`<div class="haut"><button class="lien" data-a="${a}">Retour</button><span>${t}</span></div>`;
const L0n=(i,t)=>i.filter(z=>z.t===t).length;
const pluriel=(n,m)=>n+' '+m+(n>1?'s':'');

const P={
accueil(){const d=dus().length;
  return`<h1>Mon cahier</h1>${tous().length?`<button data-a="melange">Continuer<small>${d?pluriel(d,'chose')+' à revoir aujourd’hui':'Exercices et formules mélangés'}</small></button>`:'<p>Ajoute ta première leçon pour commencer.</p>'}
  ${etat.lecons.length?`<h2>Mes leçons</h2>${etat.lecons.map(l=>{const i=items(l),n=i.filter(z=>su(z.k)).length,v=i.filter(z=>etat.p[z.k]).length;return`<button class="ligne" data-a="lecon" data-v="${l.id}">${esc(lecon(l).titre)}<small>${v?`${v} sur ${i.length} déjà travaillés${n?`, ${n} acquis`:''}`:`${pluriel(L0n(i,'f'),'formule')}, ${pluriel(L0n(i,'x'),'exercice')}`}</small></button>`}).join('')}`:''}
  <button class="sec" data-a="ajouter">Ajouter une leçon</button><button class="lien" data-a="reglages">Réglages</button>`},
lecon(){const l=etat.lecons.find(z=>z.id===ecran.id),L=lecon(l),nv=L.exos.filter(e=>!e.sur).length;
  return`${haut(esc(L.matiere))}<h1>${esc(L.titre)}</h1><button data-a="seance" data-v="${l.id}">S’entraîner<small>${pluriel(L.formules.length,'formule')}, ${pluriel(L.exos.length,'exercice')}</small></button><button class="sec" data-a="plus" data-v="${l.id}">De nouveaux exercices</button>
  ${nv?`<p class="note">${pluriel(nv,'réponse')} que l’application ne peut pas contrôler elle-même. Compare avec ton cours.</p>`:''}
  ${L.pb.length?`<p class="non">${pluriel(L.pb.length,'passage')} à corriger.</p><button class="sec" data-a="modifier" data-v="${l.id}">Voir ce qui ne va pas</button>`:''}
  ${L.formules.length?`<h2>À savoir par cœur</h2>${L.formules.map(f=>`<div class="boite"><b>${esc(f.nom)}</b>\n${fmt(f.t)}</div>`).join('')}`:''}
  ${L.connaitre.length?`<h2>À comprendre</h2>${L.connaitre.map(f=>`<div class="boite"><b>${esc(f.nom)}</b>\n${fmt(f.t)}</div>`).join('')}`:''}
  <h2>Gérer la leçon</h2><button class="sec" data-a="envoyer" data-v="${l.id}">Envoyer à quelqu’un</button>${L.pb.length?'':`<button class="sec" data-a="modifier" data-v="${l.id}">Modifier</button>`}<button class="lien" data-a="supprimer" data-v="${l.id}">Supprimer</button>`},
seance(){return haut(esc(nomL(cur.l)))+(cur.t==='f'?vueFormule():vueExo())},
plus(){const L=lecon(etat.lecons.find(l=>l.id===ecran.id)),n=IA[etat.ia]?.[0]||'mon IA';return`${haut('','retourplus')}<h1>De nouveaux exercices</h1>${ecran.mot?`<p>${esc(ecran.mot)}</p>`:''}
  <label for="sujet">Sur quoi ?</label><select id="sujet"><option value="">Toute la leçon</option>${L.exos.map(e=>`<option value="${e.cle}"${ecran.k===e.cle?' selected':''}>${esc(e.nom)}</option>`).join('')}</select>
  <label for="genre">Quel genre ?</label><select id="genre">${Object.entries(GENRES).map(([k,v])=>`<option value="${k}"${k===ecran.g?' selected':''}>${v}</option>`).join('')}</select>
  <label for="combien">Combien ?</label><select id="combien">${[5,10,20].map(z=>`<option${z===ecran.nb?' selected':''}>${z}</option>`).join('')}</select>
  ${etat.ia?'':choixIA()}<h2>1. Donne ce document à ${n}</h2><p class="note">Tout est dedans : la leçon entière, tes résultats et la demande.</p><button data-a="demplus">Copier et ouvrir ${n}</button><button class="sec" data-a="docplus">Télécharger le document</button>
  <h2><label for="txt">2. Colle ici sa réponse</label></h2><textarea id="txt" spellcheck="false">${esc(ecran.txt||'')}</textarea><button class="sec" data-a="controler">Contrôler ces exercices</button><button class="lien" data-a="ouvrirf">Ouvrir un fichier</button>`},
ajouter(){return`${haut()}<h1>Ajouter une leçon</h1><p><b>1.</b> Copie la consigne et colle-la dans ton IA, avec ton cours.</p>${etat.ia?'':choixIA()}<button data-a="consigne">Copier la consigne et ouvrir ${IA[etat.ia]?.[0]||'mon IA'}</button><button class="sec" data-a="docc">Télécharger la consigne</button>
  <p><b>2.</b> Copie toute la réponse de l’IA et colle-la ici.</p><textarea id="txt" class="long" aria-label="Texte de la leçon" spellcheck="false">${esc(ecran.txt||'')}</textarea><button data-a="controler">Contrôler la leçon</button><button class="lien" data-a="ouvrirf">Ouvrir un fichier de leçon</button>`},
controle(){const L=essaiL,s=L.exos.filter(e=>e.sur).length,n=L.exos.length+L.formules.length;
  return`${haut('','retourtxt')}<h1>${esc(ecran.plus?'Nouveaux exercices':L.titre||'Leçon sans titre')}</h1><div class="boite">${pluriel(L.formules.length,'formule')} par cœur\n${pluriel(L.exos.length,'exercice')}, dont ${s} avec la réponse contrôlée par l’application</div>
  ${L.exos.length>s?'<p class="note">Les autres réponses viennent du texte. Compare-les avec ton cours.</p>':''}
  ${L.pb.length?`<h2>${pluriel(L.pb.length,'passage')} à corriger</h2><ul>${L.pb.slice(0,12).map(p=>`<li><b>${esc(p.ou.slice(0,80))}</b><br>${esc(p.t)}</li>`).join('')}</ul><button data-a="erreurs">Copier la correction à demander</button><button class="sec" data-a="docerr">Télécharger le document</button><p class="note">Elle te redonnera le texte corrigé. Reviens au texte et colle-le à la place de l’ancien.</p>`:''}
  ${(ecran.plus?L.exos.length:n&&L.titre)?`<button class="${L.pb.length?'sec':''}" data-a="garder">${L.pb.length?'Garder quand même le reste':ecran.plus?'Les ajouter à la leçon':'Garder cette leçon'}</button>`:''}<button class="lien" data-a="retourtxt">Revenir au texte</button>`},
aide(){const n=IA[etat.ia]?.[0]||'mon IA';return`${haut('','retourexo')}<h1>Demander à mon IA</h1><label for="q">Ta question, avec tes mots</label><textarea id="q" placeholder="Pourquoi pas comme ça ?">${esc(ecran.q||'')}</textarea>
  <button class="sec" data-a="photo">${photo?'Photo prête. En reprendre une':'Prendre mon tableau en photo'}</button>
  ${etat.ia?'':choixIA()}
  <button data-a="demander">Envoyer à ${n}</button><button class="sec" data-a="docq">Télécharger le document</button><p class="note">Ta question, l’exercice, tes calculs et la leçon sont dedans. La réponse s’affiche dans ${n}.</p>`},
depart(){return`${haut()}<h1>Pour retenir, tu as besoin de…</h1>${choixR('')}<p class="note">C’est juste pour démarrer. Ensuite, l’application suit tes résultats, sujet par sujet.</p>`},
fini(){const id=S.l||etat.lecons.map(l=>l.id).find(conseil),c=id&&conseil(id);return`${haut()}<h1>${ecran.facile?'Huit réussites de suite':'C’est fait pour aujourd’hui'}</h1>${ecran.facile?'':'<p>Tout ce qui devait revenir est passé.</p>'}
  ${c?`<p>${S.l?'':esc(nomL(id))+' : '}${esc(c.t)}</p><button data-a="plus" data-v="${id}">De nouveaux exercices</button>`:''}<button${c?' class="sec"':''} data-a="libre">Je continue quand même</button><button class="sec" data-a="accueil">J’arrête là</button>`},
reglages(){return`${haut()}<h1>Réglages</h1><label for="ia">Mon IA</label><select id="ia"><option value="">Choisir</option>${Object.entries(IA).map(([k,v])=>`<option value="${k}"${k===etat.ia?' selected':''}>${k==='autre'?'Une autre IA':v[0]}</option>`).join('')}</select>
  <h2>Mes répétitions</h2><p>${etat.r?`En ce moment, un exercice que tu as déjà raté revient jusqu’à environ ${pluriel(Math.max(1,Math.round(etat.r.n)),'réussite')} de suite. Ce nombre bouge avec tes résultats.`:'L’application apprendra ton rythme quand tu commenceras.'}</p>${etat.r?`<p>Tu en veux…</p>${choixR('sec')}`:''}
  <h2>Sauvegarde</h2><p>Tout est gardé sur ce téléphone seulement. Si tu effaces les données du navigateur, tu perds tout.</p><button class="sec" data-a="sauvegarde">Enregistrer une sauvegarde</button><button class="sec" data-a="ouvrirf">Reprendre une sauvegarde</button>`}
};
const choixIA=()=>`<label for="ia">Mon IA</label><select id="ia"><option value="">Choisir</option>${Object.entries(IA).map(([k,v])=>`<option value="${k}">${k==='autre'?'Une autre IA':v[0]}</option>`).join('')}</select>`;
const choixR=c=>[['beaucoup','Beaucoup de répétitions'],['moyen','Je ne sais pas'],['peu','Peu de répétitions']].map(([v,t])=>`<button class="${c||(v==='moyen'?'sec':'')}" data-a="depart" data-v="${v}">${c&&v==='moyen'?'Un nombre moyen':t}</button>`).join('');
const vueFormule=()=>{const f=cur.f,t=`<h1>${esc(f.nom)}</h1>`;
  if(cur.voir)return`${t}<div class="formule">${fmt(f.t)}</div><p>Regarde-la, puis écris-la de mémoire.</p><button data-a="cacher">Je la cache</button>`;
  if(!cur.vu)return`${t}<p>Écris-la sur ton tableau.</p><button data-a="montrer">Voir la formule</button>`;
  return`${t}<div class="formule">${fmt(f.t)}</div><p>C’est ce que tu as écrit ?</p><button data-a="oui">Oui</button><button class="sec" data-a="non">Pas encore</button>`};
const corrige=()=>{const x=cur.x,r=x.genre==='choix'?x.choix.find(c=>c.ok).t:x.rep;return`<div class="boite">${r?`<b>Réponse :</b> ${fmt(r)}`:''}${x.corrige?(r?'\n':'')+fmt(x.corrige):''}</div>`};
const bloqueB=()=>cur.bloque?'<p class="note">Troisième erreur de suite sur ce sujet. Répéter ne suffira pas : demande pourquoi à ton IA, ou fais d’abord plus simple.</p><button class="sec" data-a="plusx">Des exercices plus simples sur ce sujet</button>':'';
const aideB='<button class="lien" data-a="aide">Demander pourquoi à mon IA</button>';
const vueExo=()=>{const x=cur.x,r=cur.r,E=`<div class="enonce">${fmt(x.enonce)}</div>`;
  const lg=r?.lignes?.some(l=>l.e)&&!r.ok?`<ol class="lignes">${r.lignes.map(l=>`<li class="${l.e}">${fmt(l.t)}${l.e==='ko'?`<br><span class="non">C’est ici que ça casse.</span><br>${fmt(l.m)}`:''}</li>`).join('')}</ol>`:'';
  if(cur.fini)return`${E}${r?`<p class="${r.ok?'bien':'non'}" role="status">${fmt(r.t)}</p>`:''}${cur.sol||x.genre==='choix'?corrige():''}${bloqueB()}<button data-a="suivant">Suivant</button>${fixe(cur)?'':'<button class="sec" data-a="encore">Encore un comme ça</button>'}${cur.sol||x.genre==='choix'?'':'<button class="lien" data-a="sol">Voir le corrigé</button>'}${aideB}`;
  if(cur.sol)return`${E}${corrige()}<p>C’est ce que tu avais ?</p><button data-a="oui">Oui</button><button class="sec" data-a="non">Non</button>${aideB}`;
  if(x.genre==='choix')return E+(cur.ordre=cur.ordre||x.choix.map((_,i)=>i).sort(()=>Math.random()-.5)).map(i=>`<button class="ligne" data-a="choix" data-v="${i}">${fmt(x.choix[i].t)}</button>`).join('');
  if(x.genre==='libre')return`${E}<p>Fais-le sur ton tableau.</p><button data-a="sol">Comparer avec le corrigé</button><button class="sec" data-a="aide">Envoyer mon tableau en photo</button>`;
  const aideS={matrice:'Une ligne de la matrice par ligne, un espace entre les nombres.',intervalle:'Écris l’intervalle, par exemple ]2 ; +∞[.'}[x.genre]||'Écris ta réponse. Si tu écris toutes tes lignes, je te montre où ça casse.';
  return`${E}<label for="rep" class="note">${aideS}</label><textarea id="rep" autocapitalize="off" autocomplete="off" spellcheck="false">${esc(cur.txt)}</textarea><div class="touches">${(x.genre==='intervalle'?[']','[','∞','∪']:['²','³','√','/']).map(t=>`<button data-a="touche" data-v="${t}" aria-label="${{'²':'Au carré','³':'Au cube','√':'Racine','/':'Barre de fraction','∞':'Infini','∪':'Réunion'}[t]||'Crochet '+t}">${t}</button>`).join('')}</div>
  ${r?`<p class="${r.forme?'note':'non'}" role="status">${fmt(r.t)}</p>${lg}`:''}${bloqueB()}<button data-a="verifier">Vérifier</button><button class="sec" data-a="aide">Envoyer mon tableau en photo</button><button class="lien" data-a="sol">Voir le corrigé</button>`};
const dessine=()=>{$('#page').innerHTML=P[ecran.p]()};

/* Vers l'IA : partage Android (texte + photo) ; sinon copie puis ouverture. */
const copier=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();return ok}};
const question=q=>{const x=cur.x,t=cur.txt?.trim(),ko=cur.r?.lignes?.find(l=>l.e==='ko');
  return`Ce document est complet : il contient ma question, mon exercice et ma leçon. Réponds directement à ma question.
Tu aides une personne qui reprend le cours depuis zéro. Réponds en français simple, en la tutoyant, en 90 mots maximum.
Réponds exactement à sa question, une idée à la fois. Pars de SON calcul, pas d'une autre méthode.
Si elle s'est trompée, montre l'endroit précis où ça casse et pourquoi, sans donner la réponse finale. Si elle demande « pourquoi » encore, continue jusqu'à une définition ou une règle, et dis-le. Si une explication ne marche pas, change complètement d'image.
Vérifie chaque calcul avant de répondre. N'invente rien.

${cur.t==='f'?'Formule : '+cur.f.nom+'\n'+cur.f.t:'Exercice : '+x.enonce+(x.rep||x.corrige?'\nCorrigé, pour toi seulement : '+[x.rep,x.corrige].filter(Boolean).join(' ; '):'')}${t?'\nMes calculs :\n'+t:''}${ko?'\nL’application signale cette ligne : '+ko.t:''}${photo?'\nLa photo montre mon tableau. Lis-la telle quelle, même si c’est faux.':''}

Ma question : ${q||'Où est mon erreur, et pourquoi ?'}

MA LEÇON ENTIÈRE, pour t’appuyer dessus (les {…} sont des nombres qui changent)
${etat.lecons.find(l=>l.id===cur.l).txt.trim()}`};
const CORRECTION=()=>'Voici des exercices pour mon application d’entraînement. Corrige ces passages, puis redonne-moi tout le texte dans le même format, dans un bloc de code :\n'+essaiL.pb.map(p=>'- '+p.ou+' : '+p.t).join('\n')+'\n\nRAPPEL DU FORMAT\n'+LIGNES+'\n\nVoici le texte :\n'+ecran.txt;
const LIGNES=`LES LIGNES D'UN EXERCICE
- NIVEAU : 1 à 4, du plus simple au plus dur.
- NOMBRES : à mettre chaque fois que c'est possible, car je refais le même exercice beaucoup de fois avec d'autres nombres. « a = 4 (3..9) » veut dire 4 la première fois, comme dans le cours, puis un entier de 3 à 9. On peut écrire « 20..200 pas 10 » et des conditions : « a ≠ b », « a < b ». Une seule lettre par nombre, sauf e et la lettre de l'inconnue.
- {calcul} est remplacé par son résultat : {a*s-b}, {p*(1+t/100)}. {haut // bas} donne une fraction simplifiée. Le reste est affiché tel quel.
- DÉPART (dès que possible) : le calcul ou l'équation de l'énoncé, seul. L'application s'en sert pour contrôler la RÉPONSE. Système : 2x + y = 7 ; x − y = 2.
- RÉPONSE, au choix : un nombre (5/6) ; une expression (x² + 6x + 9) ; des solutions (x = 0 ; x = 4) ; un système (x = 3 ; y = 1) ; un intervalle (]−∞ ; 3]) ; une matrice, lignes séparées par « ; » ([2 −1 ; −3 2]) ; une valeur arrondie (≈ 0,805).
- FORME (facultatif) : développée, réduite ou factorisée.
- CORRIGÉ : les étapes, courtes.
- Question à choix : à la place de RÉPONSE, écris CHOIX : puis une ligne par choix, « - texte », et « * » à la fin de la seule bonne réponse.
- Question de cours, tableau ou interprétation : mets seulement ÉNONCÉ et CORRIGÉ. Je comparerai moi-même.`;
const CONSIGNE=()=>`Transforme mon cours (que je te donne avec ce message) en une leçon pour mon application d'entraînement.

RÈGLES
- Reste fidèle à mon cours. N'ajoute aucune notion qui n'y est pas. Si le cours a des exercices et des corrigés, reprends-les tous.
- S'il manque des exercices, crées-en, et commence leur nom par « (ajout) ».
- FORMULE : seulement ce qu'il faut savoir par cœur. Le reste important va dans À CONNAÎTRE.
- Vérifie chaque réponse en refaisant le calcul.
- Réponds avec la leçon seule, dans un bloc de code, en respectant exactement les mots en majuscules suivis de « : ».
- Écris les calculs en texte simple, sans LaTeX : 3x², x^(n+1), √(x+1), 3/4, ln(x), e^(2x), ×, ÷.

FORMAT
LEÇON : titre
MATIÈRE : matière

À CONNAÎTRE : nom
texte

FORMULE : nom
texte court à réécrire de mémoire

EXERCICE : nom court, sans la réponse
NIVEAU : 1
NOMBRES : a = 4 (3..9) ; b = 7 (1..9) ; s = 6 (2..9)
ÉNONCÉ : Résoudre {a}x − {b} = {a*s-b}
DÉPART : {a}x − {b} = {a*s-b}
RÉPONSE : x = {s}
CORRIGÉ : {a}x = {a*s}, donc x = {s}

${LIGNES}

Voici mon cours :`;
const DEMANDE=(l,g,k,nb)=>{const L=lecon(l),X=L.exos,ex=k?X.filter(e=>e.cle===k):X,p=e=>P0(cleP(l.id,e.cle)),err=X.map(p).filter(z=>z?.e&&(!k||z===p(ex[0]))).slice(-5);
  const etatE=e=>{const z=p(e);return!z?'pas encore travaillé':z.j?'réussi':'encore difficile'};
  const but={dur:'PLUS DURS que les miens : plus d’étapes, notions du cours combinées, pièges classiques, problèmes concrets. Monte peu à peu.',autre:'DIFFÉRENTS des miens, à difficulté proche : même notion, mais question posée autrement, autre forme de calcul, question à l’envers, cas concret.',simple:'PLUS SIMPLES que les miens : découpe la méthode en petites étapes. Chaque exercice fait travailler une seule étape, puis le dernier les rassemble.'}[g];
  return`Tu es mon professeur. Ce document est complet : il contient ma demande, ma leçon entière et mes résultats. Fais directement ce qui est demandé, sans me poser de question.

MA DEMANDE
Crée ${nb} nouveaux exercices pour mon application d'entraînement.

LEÇON : ${L.titre}${L.matiere?' ('+L.matiere+')':''}
SUJET : ${k?ex[0].nom:'toute la leçon'}
CE QUE JE VEUX : des exercices ${but}

RÈGLES
- Utilise seulement les notions et les méthodes de cette leçon. Si un exercice a besoin d'autre chose, ne le mets pas.
- Ne reprends pas mes exercices avec d'autres nombres : l'application le fait déjà.
- Vérifie chaque réponse en refaisant le calcul.
- Commence chaque nom par « (ajout) ».
- Réponds avec les exercices seuls, dans un bloc de code, sans titre de leçon, au format ci-dessous.
- Écris les calculs en texte simple, sans LaTeX : 3x², x^(n+1), √(x+1), 3/4, ln(x), e^(2x), ×, ÷.

MES RÉSULTATS
${ex.map(e=>`- ${e.nom} : ${etatE(e)}`).join('\n')}
${err.length?`\nMES DERNIÈRES ERREURS\n${err.map(z=>'- '+z.e[0].replace(/\n/g,' ')+(z.e[1]?' J’ai écrit : '+z.e[1].replace(/\n/g,' puis '):'')).join('\n')}\n`:''}
FORMAT, avec un exemple
EXERCICE : (ajout) nom court, sans la réponse
NIVEAU : 3
NOMBRES : a = 4 (3..9) ; b = 7 (1..9) ; s = 6 (2..9)
ÉNONCÉ : Résoudre {a}x − {b} = {a*s-b}
DÉPART : {a}x − {b} = {a*s-b}
RÉPONSE : x = {s}
CORRIGÉ : {a}x = {a*s}, donc x = {s}

${LIGNES}

MA LEÇON ENTIÈRE
${l.txt.trim()}
`};
// Tous les passages vers l'IA : la demande est toujours copiée, donc elle marche avec n'importe laquelle.
const doc=(nom,t)=>{telecharger(nom+'.txt','\ufeff'+t);info('Document téléchargé. Donne-le à ton IA, sans rien ajouter.')};
const versIA=async t=>{const ia=IA[etat.ia];if(!ia){info('Choisis d’abord ton IA.');return false}const ok=await copier(t);if(!ok){info('Copie impossible sur ce navigateur.');return false}
  if(ia[1])open(ia[1],'_blank','noopener');info('Demande copiée. Colle-la dans '+ia[0]+'.');return true};
const telecharger=(n,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain;charset=utf-8'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const partager=async(n,t)=>{const f=new File([t],n,{type:'text/plain'});if(navigator.canShare?.({files:[f]}))try{return await navigator.share({files:[f],title:n})}catch(e){if(e.name==='AbortError')return}telecharger(n,t)};
const sansTitre=t=>t.split('\n').filter(l=>!/^[\s#>*_`]*(LEÇON|LECON|MATIÈRE|MATIERE)\b.*:/.test(l)&&!/^\s*```/.test(l)).join('\n').trim();
const controler=(t,plus)=>{const o={txt:t,id:ecran.id,plus,g:ecran.g,k:ecran.k,nb:ecran.nb,mot:ecran.mot};essaiL=M.lecon(plus?'LEÇON : Ajout\n'+sansTitre(t):t);
  // Un exercice déjà présent à l'identique n'est pas ajouté deux fois.
  if(plus){const L=lecon(etat.lecons.find(l=>l.id===ecran.id)),v=new Set(L.exos.map(e=>e.c.ENONCE)),d=essaiL.exos.filter(e=>v.has(e.c.ENONCE));essaiL.exos=essaiL.exos.filter(e=>!v.has(e.c.ENONCE));d.forEach(e=>essaiL.pb.push({ou:'Exercice « '+e.nom+' »',t:'Il est déjà dans ta leçon, avec le même énoncé. Demande-lui un exercice différent.'}))}
  aller('controle',o)};
const blocEx=e=>'EXERCICE : '+e.nom+'\n'+Object.entries({NIVEAU:e.niv,NOMBRES:e.c.NOMBRES,'ÉNONCÉ':e.c.ENONCE,'DÉPART':e.c.DEPART,'RÉPONSE':e.c.REPONSE,FORME:e.c.FORME,CHOIX:e.c.CHOIX&&'\n'+e.c.CHOIX,'CORRIGÉ':e.c.CORRIGE}).filter(([,v])=>v).map(([k,v])=>k+' : '+v).join('\n');

const A={
  accueil(){aller('accueil')},reglages(){aller('reglages')},ajouter(){aller('ajouter')},lecon(v){aller('lecon',{id:v})},
  melange(){lancer('')},seance(v){lancer(v)},
  depart(v){etat.r={...R.DEPART[v]};sauver();if(ecran.p==='reglages'){dessine();return info('C’est changé.')}suivant()},
  libre(){S.fini=true;suivant()},
  encore(){const p=P0(cur.k);p.x+=1;sauver();poser({t:cur.t,l:cur.l,k:cur.k,f:cur.f,e:cur.e})},
  suivant,cacher(){cur.voir=false;dessine()},montrer(){cur.vu=true;dessine()},
  oui(){reponse(true);suivant()},non(){reponse(false);if(cur.t==='f')suivant();else{cur.fini=true;cur.r={ok:false,t:'Il va revenir bientôt.'};dessine()}},
  verifier(){cur.txt=$('#rep').value;cur.r=M.verifier(cur.x,cur.txt);if(!cur.r.forme)reponse(cur.r.ok);if(cur.r.ok)cur.fini=true;dessine();$('#page [role=status]')?.scrollIntoView({block:'center'})},
  choix(v){const c=cur.x.choix[v];cur.txt=c.t;cur.r={ok:c.ok,t:c.ok?'Juste.':'Tu as choisi : '+c.t+'.'};reponse(c.ok);cur.fini=true;dessine()},
  sol(){if($('#rep'))cur.txt=$('#rep').value;cur.sol=true;if(cur.note!==undefined)cur.fini=true;dessine()},
  touche(v){const i=$('#rep');i.setRangeText(v,i.selectionStart,i.selectionEnd,'end');i.focus()},
  aide(){if($('#rep'))cur.txt=$('#rep').value;aller('aide')},retourexo(){aller('seance')},
  photo(){ecran.q=$('#q').value;$('#photo').value='';$('#photo').click()},
  async demander(){const t=question($('#q').value.trim());ecran.q=$('#q').value;if(!etat.ia)return info('Choisis d’abord ton IA.');
    const d={text:t,files:[photo]};if(photo&&navigator.canShare?.(d)){await copier(t);try{await navigator.share(d);return info('Si ta question n’apparaît pas, colle-la : elle est copiée.')}catch(e){if(e.name==='AbortError')return}}
    if(await versIA(t)&&photo)info('Question copiée. Colle-la, puis ajoute la photo.')},
  plus(v){const c=conseil(v);aller('plus',{id:v,g:c?.g||'autre',k:c?.k?c.k.slice(v.length+1):'',nb:10,mot:c?.t||''})},
  plusx(){if($('#rep'))cur.txt=$('#rep').value;aller('plus',{id:cur.l,g:'simple',k:cur.e?.cle||'',nb:5,exo:true})},
  retourplus(){if(ecran.exo&&cur)aller('seance');else aller('lecon',{id:ecran.id})},
  demplus(){return versIA(DEMANDE(etat.lecons.find(l=>l.id===ecran.id),ecran.g,ecran.k,ecran.nb))},
  async consigne(){if(await versIA(CONSIGNE()))info('Consigne copiée. Colle-la dans ton IA, avec ton cours (PDF, photo ou texte).')},
  controler(){const t=$('#txt').value;if(!t.trim())return info('Colle d’abord la réponse de ton IA.');controler(t,ecran.p==='plus')},
  retourtxt(){aller(ecran.plus?'plus':'ajouter',{...ecran,p:undefined,plus:undefined})},
erreurs(){return versIA(CORRECTION())},docerr(){doc('a-corriger',CORRECTION())},docc(){telecharger('consigne.txt','\ufeff'+CONSIGNE());info('Consigne téléchargée. Donne-la à ton IA avec ton cours.')},
  docq(){ecran.q=$('#q').value;doc('ma-question',question(ecran.q.trim()));if(photo)info('Document téléchargé. Donne-le à ton IA avec ta photo.')},docplus(){doc('nouveaux-exercices',DEMANDE(etat.lecons.find(l=>l.id===ecran.id),ecran.g,ecran.k,ecran.nb))},
  garder(){if(ecran.plus){const l=etat.lecons.find(z=>z.id===ecran.id),n=essaiL.exos.length;if(!n)return info('Aucun exercice à ajouter.');l.txt=l.txt.trimEnd()+'\n\n'+essaiL.exos.map(blocEx).join('\n\n')+'\n';if(sauver()){aller('lecon',{id:l.id});info(pluriel(n,'exercice')+' en plus.')}return}
    const id=ecran.id||neuf(),l=etat.lecons.find(z=>z.id===id);if(l)l.txt=ecran.txt;else etat.lecons.push({id,txt:ecran.txt});if(sauver()){aller('lecon',{id});info('Leçon gardée.')}},
  modifier(v){const l=etat.lecons.find(z=>z.id===v);if(lecon(l).pb.length){essaiL=lecon(l);aller('controle',{id:v,txt:l.txt})}else aller('ajouter',{id:v,txt:l.txt})},
  envoyer(v){const l=etat.lecons.find(z=>z.id===v);partager(M.slug(lecon(l).titre)+'.txt',l.txt)},
  supprimer(v,b){if(!b.dataset.sur){b.dataset.sur=1;b.textContent='Appuie encore pour supprimer';return}etat.lecons=etat.lecons.filter(l=>l.id!==v);for(const k in etat.p)if(k.startsWith(v+'/'))delete etat.p[k];sauver();aller('accueil')},
  sauvegarde(){telecharger('mon-cahier-'+jour()+'.json',JSON.stringify(etat))},
  ouvrirf(){$('#fichier').value='';$('#fichier').click()}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset.v,b)});
document.addEventListener('change',async e=>{const t=e.target;
  if(t.id==='sujet')ecran.k=t.value;else if(t.id==='genre')ecran.g=t.value;else if(t.id==='combien')ecran.nb=+t.value;
  else if(t.id==='ia'){etat.ia=t.value;sauver();if(ecran.p==='aide')ecran.q=$('#q').value;if(ecran.p==='plus'||ecran.p==='ajouter')ecran.txt=$('#txt').value;if(ecran.p!=='reglages')dessine()}
  else if(t.id==='photo'&&t.files[0]){photo=t.files[0];dessine()}
  else if(t.id==='fichier'&&t.files[0]){const s=await t.files[0].text();if(!/^\s*\{/.test(s))return controler(s,ecran.p==='plus');
    try{const d=JSON.parse(s);if(!Array.isArray(d.lecons)||!d.lecons.every(l=>/^\w+$/.test(l.id)&&typeof l.txt==='string')||!d.p||typeof d.p!=='object')throw 0;
      // On ajoute les leçons du fichier. Rien de ce qui est déjà là n'est effacé.
      let n=0;for(const l of d.lecons){const d1=etat.lecons.find(z=>z.id===l.id);if(!d1){etat.lecons.push({id:l.id,txt:l.txt});n++}else if(d1.txt!==l.txt){const id=neuf();etat.lecons.push({id,txt:l.txt});n++;for(const k in d.p)if(k.startsWith(l.id+'/'))d.p[id+k.slice(l.id.length)]=d.p[k]}}
      for(const k in d.p)if(!etat.p[k]&&Number.isFinite(d.p[k]?.j))etat.p[k]=d.p[k];if(!etat.r&&Number.isFinite(d.r?.n)&&Number.isFinite(d.r?.f))etat.r={n:d.r.n,f:d.r.f};sauver();aller('accueil');info('Sauvegarde reprise. '+pluriel(n,'leçon')+' en plus.')}catch{info('Ce fichier n’est pas une sauvegarde de cette application.')}}});
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
dessine();
}
