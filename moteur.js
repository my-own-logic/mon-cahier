// Moteur : lit les calculs, lit les leçons écrites en texte, vérifie les réponses. Aucune leçon n'est écrite ici.
const M={};
{
const SUP={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+','ⁿ':'n','ˣ':'x'};
M.net=s=>String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿˣ]+/g,m=>'^('+[...m].map(c=>SUP[c]).join('')+')').replace(/[₀-₉]/g,'').replace(/[−–]/g,'-').replace(/[×·⋅]/g,'*').replace(/[÷:]/g,'/').replace(/,/g,'.').replace(/½/g,'(1/2)').replace(/[\[{]/g,'(').replace(/[\]}]/g,')').replace(/[€%]/g,'').replace(/(\d)\s+(?=\d{3}(?!\d))/g,'$1').replace(/\s+/g,' ').trim().toLowerCase();
const FN={ln:Math.log,exp:Math.exp,sqrt:Math.sqrt,racine:Math.sqrt,abs:Math.abs};
M.lire=(s,noms=[])=>{
  const src=M.net(s);if(/[\d.] +[\d.]/.test(src))throw Error('Il manque un signe entre deux nombres.');
  const t=src.replace(/ /g,'');let i=0;const vars=new Set();
  if(!t)throw Error('Écris un calcul.');
  const err=()=>{throw Error(i<t.length?'Je ne comprends pas « '+t[i]+' » à cet endroit.':'Il manque quelque chose à la fin.')};
  const somme=()=>{let a=terme();while(t[i]==='+'||t[i]==='-'){const o=t[i++],g=a,d=terme();a=o==='+'?v=>g(v)+d(v):v=>g(v)-d(v)}return a};
  const terme=()=>{let a=signe();while(i<t.length&&/[*/a-z0-9(√.]/.test(t[i])){const o=/[*/]/.test(t[i])?t[i++]:'*',g=a,d=signe();a=o==='*'?v=>g(v)*d(v):v=>g(v)/d(v)}return a};
  const signe=()=>{if(t[i]==='-'){i++;const a=signe();return v=>-a(v)}if(t[i]==='+'){i++;return signe()}return puis()};
  const puis=()=>{const a=atome();if(t[i]==='^'){i++;const e=expo();return v=>Math.pow(a(v),e(v))}return a};
  const expo=()=>{if(t[i]==='-'){i++;const a=expo();return v=>-a(v)}return puis()};
  const atome=()=>{
    if(t[i]==='√'){i++;const a=atome();return v=>Math.sqrt(a(v))}
    if(t[i]==='('){i++;const a=somme();if(t[i]!==')')err();i++;return a}
    const m=/^(\d+(\.\d+)?|\.\d+)/.exec(t.slice(i));
    if(m){i+=m[0].length;const n=parseFloat(m[0]);return()=>n}
    const f=/^(ln|exp|sqrt|racine|abs)/.exec(t.slice(i));
    if(f){i+=f[0].length;const a=puis(),g=FN[f[0]];return v=>g(a(v))}
    if(/[a-z]/.test(t[i]||'')){const c=t[i++];if(c==='e'&&!noms.includes('e'))return()=>Math.E;vars.add(c);return v=>v[c]}
    err()};
  const f=somme();if(i<t.length)err();
  return{f,vars:[...vars],t};
};
const JEUX=[[2,3,5,7],[1,4,2,6],[5,2,3,1.5],[0.5,1.5,2.5,3.5],[-2,3,-1,4],[3,-4,2,-5],[-1.5,-2.5,-3,-0.7],[7,0.3,1.1,2.2]];
const pres=(a,b,tol=1e-9)=>Math.abs(a-b)<=tol*Math.max(1,Math.abs(a),Math.abs(b));
// Deux expressions sont égales si elles donnent le même résultat avec plusieurs nombres.
M.compare=(A,B,tol)=>{
  const vars=[...new Set([...A.vars,...B.vars])].sort();let n=0;
  for(let k=0;k<(vars.length?JEUX.length:1);k++){const v=Object.fromEntries(vars.map((c,i)=>[c,JEUX[k][i%4]+(i>3?i:0)])),a=A.f(v),b=B.f(v);
    if(!Number.isFinite(a)||!Number.isFinite(b)){if(Number.isFinite(a)!==Number.isFinite(b)&&!vars.length)return{egal:false,v,a,b};continue}
    n++;if(!pres(a,b,tol))return{egal:false,v,a,b}}
  return{egal:n>0?true:null};
};
M.nb=n=>Number.isFinite(n)?String(Math.round(n*1e6)/1e6).replace('.',',').replace('-','−'):'impossible';
const nb4=n=>M.nb(Math.round(n*1e4)/1e4);

/* ---------- Leçon en texte ---------- */
const sansAcc=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/gi,'oe');
const CLES={LECON:1,MATIERE:1,'A CONNAITRE':1,FORMULE:1,EXERCICE:1,NIVEAU:1,NOMBRES:1,ENONCE:1,DEPART:1,REPONSE:1,FORME:1,CHOIX:1,CORRIGE:1};
M.slug=s=>sansAcc(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'sans-nom';
M.lecon=txt=>{
  const L={titre:'',matiere:'',connaitre:[],formules:[],exos:[],pb:[]};let bloc=null,cle='';
  for(const brut of String(txt).replace(/\r/g,'').split('\n')){
    if(/^\s*```/.test(brut)||/^\s*[-_=]{3,}\s*$/.test(brut))continue;
    const m=/^[\s#>*_]*([A-ZÀ-ÜŒ ]{4,}?)[\s*_]*:[\s*_]*(.*)$/.exec(brut),k=m&&sansAcc(m[1].trim());
    if(k&&CLES[k]){const v=m[2].replace(/\*\*\s*$/,'').trim();cle=k;
      if(k==='LECON'){if(L.titre)L.pb.push({ou:v,t:'Il y a deux leçons dans ce texte. Colle-les une par une.'});else L.titre=v;bloc=null}
      else if(k==='MATIERE')L.matiere=v;
      else if(k==='A CONNAITRE'){bloc={nom:v,t:''};L.connaitre.push(bloc)}
      else if(k==='FORMULE'){bloc={nom:v,t:''};L.formules.push(bloc)}
      else if(k==='EXERCICE'){bloc={nom:v,c:{}};L.exos.push(bloc)}
      else if(!bloc||!bloc.c)L.pb.push({ou:brut.trim(),t:'Cette ligne doit être placée sous un EXERCICE.'});
      else bloc.c[k]=v;
      continue}
    if(!bloc)continue;
    if(bloc.c){if(cle!=='EXERCICE')bloc.c[cle]=(bloc.c[cle]?bloc.c[cle]+'\n':'')+brut.replace(/\*\*/g,'').trimEnd()}
    else bloc.t+=(bloc.t?'\n':'')+brut.replace(/\*\*/g,'').trimEnd();
  }
  if(!L.titre)L.pb.push({ou:'Début',t:'Il manque la ligne « LEÇON : titre ».'});
  const vus={},cleU=(p,n)=>{const s=p+M.slug(n);vus[s]=(vus[s]||0)+1;return vus[s]>1?s+'-'+vus[s]:s};
  for(const f of[...L.formules,...L.connaitre])f.t=f.t.trim();
  L.formules=L.formules.filter(f=>{if(!f.t){L.pb.push({ou:'Formule « '+f.nom+' »',t:'Le texte de la formule est vide.'});return false}f.cle=cleU('f-',f.nom);return true});
  L.exos=L.exos.filter(e=>{e.cle=cleU('x-',e.nom);for(const k in e.c)e.c[k]=e.c[k].trim();e.niv=parseInt(e.c.NIVEAU)||1;
    try{e.nbs=nombres(e.c.NOMBRES);e.sur=essai(e);return true}catch(x){L.pb.push({ou:'Exercice « '+e.nom+' »',t:x.message});return false}});
  if(!L.formules.length&&!L.exos.length&&!L.pb.length)L.pb.push({ou:'Leçon',t:'Aucune formule et aucun exercice trouvés.'});
  return L;
};
// NOMBRES : a = 5 (1..12) ; b = 2..6 pas 2 ; a ≠ b   → 5 la première fois, puis au hasard.
const nombres=s=>{const r={v:[],si:[]};if(!s)return r;
  for(const p of s.split(/[;\n]/).map(x=>x.trim()).filter(Boolean)){
    const N='([−-]?\\d+(?:[.,]\\d+)?)',m=new RegExp('^([a-zA-Z])\\s*=\\s*(?:'+N+'\\s*\\(\\s*)?'+N+'\\s*(?:\\.\\.|…|à)\\s*'+N+'(?:\\s*pas\\s*(?:de\\s*)?'+N+')?\\s*\\)?$','i').exec(p),f=x=>x===undefined?undefined:parseFloat(x.replace(',','.').replace('−','-'));
    const c=/^(.+?)\s*(≠|!=|<=|>=|≤|≥|<|>)\s*(.+)$/.exec(p);
    if(m){const o={n:m[1].toLowerCase(),d:f(m[2]),a:f(m[3]),b:f(m[4]),pas:f(m[5])||1};if(o.a>o.b||o.pas<=0)throw Error('NOMBRES : « '+p+' » est à l’envers.');r.v.push(o)}
    else if(c)r.si.push([c[1],c[2],c[3]]);
    else{const u=new RegExp('^([a-z])\\s*=\\s*'+N+'$','i').exec(p);if(!u)throw Error('NOMBRES : je ne comprends pas « '+p+' ».');const x=f(u[2]);r.v.push({n:u[1].toLowerCase(),d:x,a:x,b:x,pas:1})}
  }return r};
const OPS={'≠':(a,b)=>!pres(a,b),'!=':(a,b)=>!pres(a,b),'<':(a,b)=>a<b,'>':(a,b)=>a>b,'≤':(a,b)=>a<=b,'<=':(a,b)=>a<=b,'≥':(a,b)=>a>=b,'>=':(a,b)=>a>=b};
const val=(s,v)=>{const e=M.lire(s,Object.keys(v));for(const c of e.vars)if(!(c in v))throw Error('« '+c+' » n’est pas dans NOMBRES.');return e.f(v)};
const pgcd=(a,b)=>b?pgcd(b,a%b):Math.abs(a);
// {calcul} est remplacé par son résultat ; {haut // bas} donne une fraction simplifiée.
const remplir=(t,v)=>{if(!t)return'';
  let r=t.replace(/\{([^{}]+)\}/g,(z,x)=>{const q=x.split('//');let o;
    if(q.length===2){let a=Math.round(val(q[0],v)),b=Math.round(val(q[1],v));if(!b)throw Error('Division par zéro dans '+z);if(b<0){a=-a;b=-b}const g=pgcd(a,b)||1;o=b/g===1?M.nb(a/g):M.nb(a/g)+'/'+b/g}
    else{const n=val(x,v);if(!Number.isFinite(n))throw Error('Le calcul '+z+' est impossible.');o=M.nb(n)}
    return'\u0001'+o+'\u0002'});
  return r.replace(/\+ ?\u0001−/g,'− \u0001').replace(/[−-] \u0001−/g,'+ \u0001').replace(/([×÷*] ?)\u0001(−[^\u0002]*)\u0002/g,'$1($2)').replace(/\u0001(−?)1\u0002(?=[a-z](?![a-zà-ü]))/g,'$1').replace(/[\u0001\u0002]/g,'')};
M.tirage=(e,premier)=>{
  for(let k=0;k<400;k++){const v={};for(const o of e.nbs.v)v[o.n]=premier&&!k&&o.d!==undefined?o.d:Math.round((o.a+o.pas*Math.floor(Math.random()*(Math.floor((o.b-o.a)/o.pas+1e-9)+1)))*1e6)/1e6;
    if(e.nbs.si.every(([a,o,b])=>OPS[o](val(a,v),val(b,v))))return poser(e,v)}
  throw Error('NOMBRES : aucune valeur ne respecte les conditions.')};
const poser=(e,v)=>{const c=e.c,x={nom:e.nom,v,enonce:remplir(c.ENONCE,v),depart:remplir(c.DEPART,v),rep:remplir(c.REPONSE,v),corrige:remplir(c.CORRIGE,v),forme:M.slug(c.FORME||'')};
  if(c.CHOIX){x.genre='choix';x.choix=c.CHOIX.split('\n').map(l=>l.replace(/^\s*[-•]\s*/,'').trim()).filter(Boolean).map(l=>({t:remplir(l.replace(/\s*\*+$/,''),v),ok:/\*$/.test(l)}))}
  else x.att=attendu(x.rep),x.genre=x.att.g;
  return x};
const MOT=/[a-zà-ü]{3,}/i,motSeul=s=>MOT.test(s.replace(/ln|exp|sqrt|racine|abs/gi,''));
const bornes=s=>{const m=/^([\[\]])([^;\[\]]+);([^;\[\]]+)([\[\]])$/.exec(s.trim());if(!m)return null;const f=x=>/∞|inf/i.test(x)?(/[−-]/.test(x)?-Infinity:Infinity):val(x,{});return[m[1],f(m[2]),f(m[3]),m[4]]};
const intervalle=s=>{const r=s.replace(/^\s*S\s*=\s*/i,'').split(/∪|\bU\b|\bu\b/).map(bornes);if(r.some(x=>!x))return null;return r.sort((a,b)=>a[1]-b[1])};
const matrice=s=>String(s).replace(/^[^=\[(]*=/,'').replace(/[\[\]()|]/g,' ').split(/[;\n]/).map(l=>l.trim()).filter(Boolean).map(l=>l.split(/\s+/).map(x=>val(x,{})));
const morceaux=s=>s.replace(/^\s*S\s*=\s*/i,'').replace(/^\s*\{(.*)\}\s*$/,'$1').split(/;|\n|\bou\b|\bet\b/i).map(x=>x.trim()).filter(Boolean).map(x=>{const m=/^([a-zA-Z])[₀-₉0-9]?\s*=(?!.*=)\s*(.+)$/.exec(x);return m?{n:m[1].toLowerCase(),t:m[2]}:{n:'',t:x}});
const attendu=r=>{
  if(!r)return{g:'libre'};const t=r.trim();
  if(/^\][^\[]|\[$|∞/.test(t)){try{const i=intervalle(t);if(i)return{g:'intervalle',i}}catch{}return{g:'libre'}}
  if(/^\[.*\]$/s.test(t)){try{const m=matrice(t);if(m.length&&m.every(l=>l.length===m[0].length))return{g:'matrice',m}}catch{}return{g:'libre'}}
  if(motSeul(t))return{g:'libre'};
  try{const ap=/^≈/.test(t)||/=\s*≈/.test(t),p=morceaux(t.replace(/≈/g,''));
    if(p.length>1||p[0].n){const l=p.map(x=>({...x,v:val(x.t,{})}));return{g:'liste',l,ap,noms:[...new Set(l.map(x=>x.n))]}}
    return{g:'calcul',e:M.lire(p[0].t),ap}}catch{return{g:'libre'}}};
M.fonction=s=>s.replace(/^\s*[a-z][’']*[a-z]?\s*\([^)]*\)\s*=/i,'').replace(/^\s*[A-Z]\s*=/,'');
// Solutions possibles : { x:0 } et { x:4 }, ou bien { x:3, y:1 }.
const solutions=a=>{const n=a.noms;return n.length===1?a.l.map(x=>({[x.n]:x.v})):a.l.length===n.length?[Object.fromEntries(a.l.map(x=>[x.n,x.v]))]:null};
// Vérifie chaque exercice en le tirant plusieurs fois. Renvoie true si la réponse est confirmée par un calcul indépendant.
const essai=e=>{
  if(!e.c.ENONCE)throw Error('Il manque ENONCÉ.');
  if(!e.c.REPONSE&&!e.c.CHOIX&&!e.c.CORRIGE)throw Error('Il manque RÉPONSE, CHOIX ou CORRIGÉ.');
  let sur=true;
  for(let k=0;k<(e.nbs.v.length?25:1);k++){const x=M.tirage(e,!k);
    if(x.genre==='choix'){if(x.choix.length<2||x.choix.filter(c=>c.ok).length!==1)throw Error('CHOIX : il faut au moins deux choix, et une seule bonne réponse marquée par *.');sur=false;continue}
    if(x.genre==='libre'){if(!x.rep&&!x.corrige)throw Error('Il manque la réponse.');sur=false;continue}
    if(!x.depart){sur=false}
    else{const ou=' Exemple : '+x.enonce.replace(/\s+/g,' ').slice(0,90);
      if(x.genre==='calcul'){let d;try{d=M.lire(M.fonction(x.depart))}catch(z){throw Error('DÉPART : '+z.message)}if(M.compare(d,x.att.e,x.att.ap?.01:undefined).egal===false)throw Error('La RÉPONSE ('+x.rep+') n’est pas égale au DÉPART ('+x.depart+').'+ou)}
      else if(x.genre==='liste'){const S=solutions(x.att);if(!S||S.some(s=>!x.depart.split(/[;\n]/).filter(l=>l.trim()).every(l=>tient(l,s,x.att.ap)===true)))throw Error('La RÉPONSE ('+x.rep+') ne vérifie pas le DÉPART ('+x.depart+').'+ou)}
      else sur=false}
    if(x.genre==='calcul'||x.genre==='liste'||x.genre==='intervalle'||x.genre==='matrice'){const r=M.verifier(x,x.rep.replace(/≈/g,''));if(!r.ok)throw Error('L’application ne reconnaît pas sa propre réponse ('+x.rep+') : '+r.t)}
  }return sur};
const tient=(l,s,ap)=>{const p=l.split('=');if(p.length<2)return null;try{const v=p.map(q=>val(q,s));return v.every(z=>Number.isFinite(z))?v.every(z=>pres(z,v[0],ap?.02:1e-6)):null}catch{return null}};

/* ---------- Vérification d'une réponse ---------- */
const termes=n=>{let p=0,r=1;[...n].forEach((c,i)=>{if(c==='(')p++;else if(c===')')p--;else if(i&&!p&&/[+-]/.test(c)&&!/[*/^+-]/.test(n[i-1]))r++});return r};
const NOMBRE=/^-?\(?-?\d*\.?\d+\)?(\/\(?-?\d+\)?)?$/;
// Première ligne fausse : les suivantes en découlent, on ne montre que celle-là.
M.lignes=(x,L)=>{
  let casse=false,prec=null;const D=x.genre==='calcul'&&x.depart&&!/=/.test(M.fonction(x.depart))?M.lire(M.fonction(x.depart)):null,S=x.genre==='liste'?solutions(x.att):null;
  const permis=new Set([...(D?.vars||[]),...(x.genre==='calcul'?x.att.e.vars:[])]);
  return L.map(t=>{
    if(casse)return{t,e:''};
    const ko=m=>{casse=true;return{t,e:'ko',m}};
    if(/≈|<|>|≤|≥|\bou\b|\bet\b|;|⇔|→/.test(t)||motSeul(t))return{t,e:''};
    const m=M.fonction(t).split('=').map(z=>z.trim()).filter(Boolean);let e;try{e=m.map(z=>M.lire(z))}catch{return{t,e:''}}
    const vars=new Set(e.flatMap(z=>z.vars));
    if(S&&vars.size){if(m.length<2)return{t,e:''};if(![...vars].every(c=>x.att.noms.includes(c)))return{t,e:''};
      const r=S.map(s=>tient(t,s,true));if(r.includes(true))return{t,e:'ok'};if(r.includes(null))return{t,e:''};
      return ko('Avec la bonne valeur, la gauche et la droite ne sont plus égales : quelque chose a changé à cette ligne.')}
    if([...vars].some(c=>!permis.has(c)))return{t,e:''};
    for(let i=1;i<m.length;i++){const r=M.compare(e[i-1],e[i],.005);if(r.egal===false){const v=Object.entries(r.v).map(([k,n])=>k+' = '+M.nb(n)).join(' et ');return ko(`${m[i-1]} n’est pas égal à ${m[i]}. ${v?'Avec '+v+', à':'À'} gauche on trouve ${nb4(r.a)}, à droite ${nb4(r.b)}.`)}}
    if(D){const r=M.compare(e[0],D,.005);if(r.egal===true){prec=t;return{t,e:'ok'}}
      if(m.length===1||/^\s*=/.test(t)||vars.size)return ko(vars.size||!Number.isFinite(e[0].f({}))?'Cette ligne ne vaut plus la même chose que '+(prec?'la ligne d’avant.':'l’énoncé.'):`Cette ligne vaut ${nb4(e[0].f({}))}. ${prec?'La ligne d’avant':'L’énoncé'} ne vaut pas ça.`)}
    return{t,e:m.length>1?'ok':''}})};
M.verifier=(x,txt)=>{
  const non=t=>({ok:false,forme:true,t}),L=String(txt).split('\n').map(l=>l.trim()).filter(Boolean);if(!L.length)return non('Écris d’abord ta réponse.');
  if(x.genre==='intervalle'){let i;try{i=intervalle(L.at(-1))}catch{}if(!i)return non('Écris un intervalle, par exemple ]2 ; +∞[.');const a=x.att.i,ok=i.length===a.length&&i.every((z,k)=>z[0]===a[k][0]&&z[3]===a[k][3]&&[1,2].every(q=>z[q]===a[k][q]||pres(z[q],a[k][q],1e-3)));
    const nbs=!ok&&i.length===a.length&&i.every((z,k)=>[1,2].every(q=>z[q]===a[k][q]||pres(z[q],a[k][q],1e-3)));return{ok,t:ok?'Juste.':nbs?'Les bornes sont bonnes. Regarde le sens des crochets.':'Ce n’est pas encore ça.'}}
  if(x.genre==='matrice'){let m;try{m=matrice(L.join('\n'))}catch{return non('Une ligne de la matrice par ligne, avec un espace entre les nombres.')}const a=x.att.m;
    if(m.length!==a.length||m.some(l=>l.length!==a[0].length))return{ok:false,t:'Ta matrice n’a pas le bon format.'};
    for(let i=0;i<a.length;i++)for(let j=0;j<a[0].length;j++)if(!pres(m[i][j],a[i][j],1e-3))return{ok:false,t:`Regarde la case ligne ${i+1}, colonne ${j+1}.`};return{ok:true,t:'Juste.'}}
  const xm=x.genre==='calcul'&&!x.att.e.vars.includes('x')&&!/x/.test(M.net(x.depart||'')),P=L.map(l=>xm?l.replace(/(\d)\s*[xX]\s*(?=[\d(])/g,'$1×'):l);
  const lignes=P.length>1||/=.*=/.test(P[0])||x.genre==='calcul'&&/=/.test(M.fonction(P[0]))?M.lignes(x,P):null,faux=lignes?.find(l=>l.e==='ko');
  const fin=r=>({...r,lignes,...(faux&&r.ok?{ok:false,t:'Ta réponse est juste, mais une ligne est fausse.'}:{})});
  if(x.genre==='liste'){const n=x.att.l.length;let p=[],r;
    try{for(let k=1;k<=P.length&&p.length<n;k++)p=morceaux(P.slice(-k).join('\n'));r=p.map(z=>({...z,v:val(z.t.split('=').pop(),{})}))}catch{return faux?fin({ok:false,t:'Ce n’est pas encore ça.'}):non('Écris ta réponse à la fin, par exemple : '+(x.att.noms.length>1?x.att.noms.map(c=>c+' = …').join(' ; '):'x = …')+'.')}
    if(r.length<n)return fin({ok:false,t:r.every(z=>x.att.l.some(a=>pres(a.v,z.v,.005)))?`C’est juste, mais il manque quelque chose : ${n} valeurs sont attendues.`:'Ce n’est pas encore ça.'});
    const tol=x.att.ap?.01:1e-4,reste=[...x.att.l];const ok=r.length===n&&r.every((z,i)=>{const k=reste.findIndex(a=>(z.n?a.n===z.n||!a.n:x.att.noms.length>1?a===x.att.l[i]:true)&&pres(a.v,z.v,tol));if(k<0)return false;reste.splice(k,1);return true});
    return fin({ok,t:ok?'Juste.':'Ce n’est pas encore ça.'})}
  let e;const der=M.fonction(P.at(-1)).split(/[=≈]/).pop();try{if(motSeul(der))throw 0;e=M.lire(der)}catch(z){return non(z?.message||'Écris seulement le calcul, sans phrase.')}
  const A=x.att.e;
  if(M.compare(e,A,x.att.ap?.01:undefined).egal!==true){
    if(!e.vars.length&&!A.vars.length&&M.compare(e,A,.004).egal===true&&/\./.test(e.t))return non('C’est une valeur arrondie. Donne la valeur exacte.');
    return fin({ok:false,t:'Ce n’est pas encore ça.'})}
  const n=e.t,at=A.t;
  if(!A.vars.length&&NOMBRE.test(at)&&!NOMBRE.test(n))return non('La valeur est juste, mais le calcul n’est pas fini.');
  if(x.depart&&n===M.net(M.fonction(x.depart)).replace(/ /g,'')&&n!==at)return non('C’est l’énoncé. Continue le calcul.');
  const q=s=>s.replace(/\^\((\w+)\)/g,'^$1');
  if(/^developp|^redui/.test(x.forme)){if(q(n).includes('('))return non('C’est égal, mais il reste des parenthèses.');if(termes(q(n))>termes(q(at)))return non('C’est égal, mais tu peux encore réduire.')}
  if(/^factoris/.test(x.forme)){if(termes(n)>1||!q(n).includes('('))return non('C’est égal, mais ce n’est pas encore un produit.')}
  return fin({ok:true,t:/\//.test(n)&&NOMBRE.test(n)&&NOMBRE.test(at)&&n!==at?'Juste. La fraction peut s’écrire plus simplement : '+x.rep:'Juste.'});
};
}
if(typeof module!=='undefined')module.exports=M;
