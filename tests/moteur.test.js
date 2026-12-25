const M=require('../moteur.js'),fs=require('fs');let n=0,ko=0;const T=(nom,c,d)=>{n++;if(!c){ko++;console.log('KO',nom,d===undefined?'':JSON.stringify(d))}};
const L0=M.lecon(fs.readFileSync(__dirname+'/../lecons/lecon-0.txt','utf8'));
T('lecon0 sans problème',!L0.pb.length,L0.pb);T('18 exos',L0.exos.length===18,L0.exos.length);T('6 formules',L0.formules.length===6);T('tous contrôlés',L0.exos.every(e=>e.sur),L0.exos.filter(e=>!e.sur).map(e=>e.nom));
// réponses du corrigé papier, premier tirage
const pap=['3','−8','−4','5/6','2/3','x⁸','x^8','x^4','0,125','4','2x+8','6x-12','x²-3x-10','x²-8x+16','5x(x+2)','(x-3)(x+3)','3','6'];
L0.exos.forEach((e,i)=>{const x=M.tirage(e,true),r=M.verifier(x,pap[i]);T('papier '+e.nom,r.ok,[x.enonce,r]);T('faux '+e.nom,!M.verifier(x,'77').ok);if(x.depart!==x.rep)T('énoncé recopié '+e.nom,!M.verifier(x,x.depart).ok,x)});
for(const e of L0.exos)for(let k=0;k<200;k++){const x=M.tirage(e);T('hasard '+e.nom,M.verifier(x,x.rep).ok,x);T('écriture '+e.nom,!/undefined|NaN|\{|\+ −|− −/.test(x.enonce+x.rep+x.corrige),x)}
// autres matières et autres formes : même format, aucun code en plus
const L=M.lecon(`\`\`\`
**LEÇON : Un peu de tout**
MATIÈRE : Test
À CONNAÎTRE : Delta
Δ = b² − 4ac
EXERCICE : Equation
NOMBRES : a = 4 (3..9) ; b = 7 (1..9) ; s = 6 (2..9)
ÉNONCÉ : Résoudre {a}x − {b} = {a*s-b}
DÉPART : {a}x − {b} = {a*s-b}
RÉPONSE : x = {s}
EXERCICE : Second degré
ÉNONCÉ : Résoudre 2x² − 3x − 2 = 0
DÉPART : 2x² − 3x − 2 = 0
RÉPONSE : x = −1/2 ; x = 2
EXERCICE : Système
ÉNONCÉ : Résoudre 2x + y = 7 ; x − y = 2
DÉPART : 2x + y = 7 ; x − y = 2
RÉPONSE : x = 3 ; y = 1
EXERCICE : Inéquation
ÉNONCÉ : Résoudre 2x − 1 < 5x + 8
RÉPONSE : ]−3 ; +∞[
EXERCICE : Union
ÉNONCÉ : Domaine de ln(x² − 4)
RÉPONSE : ]−∞ ; −2[ ∪ ]2 ; +∞[
EXERCICE : Matrice
ÉNONCÉ : Inverse de [2 1 ; 3 2]
RÉPONSE : [2 −1 ; −3 2]
EXERCICE : Log
ÉNONCÉ : Résoudre e^(2x) = 5
DÉPART : e^(2x) = 5
RÉPONSE : x = ≈ ln(5)/2
EXERCICE : Dérivée
ÉNONCÉ : Dériver k(x) = x e^x
RÉPONSE : (1 + x)e^x
EXERCICE : Ecart type
ÉNONCÉ : Ecart-type de 2 ; 4 ; 4 ; 6
RÉPONSE : √2
EXERCICE : Prix
NOMBRES : p = 80 (20..200 pas 10) ; t = 25 (5..50 pas 5)
ÉNONCÉ : Un prix de {p} € augmente de {t} %. Nouveau prix ?
RÉPONSE : {p*(1+t/100)}
CORRIGÉ : {p} × {1+t/100} = {p*(1+t/100)}
EXERCICE : Fret
ÉNONCÉ : 2 400 × 1,35 × 0,90
RÉPONSE : 2 916 €
EXERCICE : Type de variable
ÉNONCÉ : Le nombre d'enfants est une variable :
CHOIX :
- quantitative discrète *
- qualitative nominale
EXERCICE : Economie
ÉNONCÉ : Qu'est-ce que l'inflation ?
CORRIGÉ : Réponse : une hausse générale et durable des prix.
\`\`\``);
T('divers sans problème',!L.pb.length,L.pb);T('13 exos',L.exos.length===13,L.exos.length);T('connaître',L.connaitre[0]?.t==='Δ = b² − 4ac',L.connaitre);
const X=i=>M.tirage(L.exos[i],true),V=(i,r)=>M.verifier(X(i),r);
const ok=[[0,'x=6'],[0,'6'],[0,'4x=17+7\n4x=24\nx=6'],[1,'2 et -0,5'],[1,'x₁ = -1/2 ; x₂ = 2'],[1,'S = {-1/2 ; 2}'],[1,'x=2 ou x=-1/2'],[2,'x=3\ny=1'],[2,'y=1 ; x=3'],[2,'3 ; 1'],[3,'S = ]-3 ; +∞['],[4,']2;+∞[ U ]-∞;-2['],[5,'2 -1\n-3 2'],[5,'[2 -1 ; -3 2]'],[6,'0,805'],[6,'ln(5)/2'],[7,'e^x + x e^x'],[7,"k'(x) = (1+x)e^x"],[8,'√2'],[9,'100 €'],[9,'80x25/100 = 20\n80+20 = 100'],[10,'2 916'],[10,'2916€']];
for(const[i,r]of ok){const z=V(i,r);T('ok '+L.exos[i].nom+' : '+r,z.ok,z)}
const non=[[0,'x=5'],[1,'2'],[1,'x=2 ; x=1/2'],[2,'1 ; 3'],[2,'x=1 ; y=3'],[3,'[-3 ; +∞['],[4,']2 ; +∞['],[5,'2 1\n-3 2'],[6,'0,9'],[7,'e^x'],[8,'2'],[9,'105']];
for(const[i,r]of non)T('non '+L.exos[i].nom+' : '+r,!V(i,r).ok);
T('genres',L.exos.map((_,i)=>X(i).genre).join()==='liste,liste,liste,intervalle,intervalle,matrice,liste,calcul,calcul,calcul,calcul,choix,libre',L.exos.map((_,i)=>X(i).genre));
// où ça casse
const p6=()=>({...M.tirage(L0.exos[0],true),depart:'6 − 3 × 3 + 11',rep:'8',att:{g:'calcul',e:M.lire('8')}});
let r=M.verifier(p6(),'6-9+11\n6-20\n14');T('casse ligne 2',r.lignes.map(l=>l.e).join()==='ok,ko,',r);
r=V(0,'4x = 17-7\n4x=10\nx=2,5');T('casse équation ligne 1',r.lignes[0].e==='ko',r);
r=V(0,'4x = 24\nx = 24-4\nx=20');T('casse équation ligne 2',r.lignes.map(l=>l.e).join()==='ok,ko,',r);
r=M.verifier(M.tirage(L0.exos[13],true),'x²-16');T('carré incomplet',!r.ok);
r=M.verifier(M.tirage(L0.exos[13],true),'x² - 2*x*4 + 4²\nx²-8x+8');T('casse carré',r.lignes[1].e==='ko',r);
// leçons mal écrites : l'erreur est détectée et le reste gardé
const B=M.lecon(`LEÇON : Mauvaise
EXERCICE : Fausse réponse
ÉNONCÉ : Calculer 2 + 3 × 4
DÉPART : 2 + 3 × 4
RÉPONSE : 20
EXERCICE : Fausse solution
ÉNONCÉ : Résoudre 2x = 6
DÉPART : 2x = 6
RÉPONSE : x = 4
EXERCICE : Lettre inconnue
NOMBRES : a = 1..5
ÉNONCÉ : {a} + {b}
RÉPONSE : {a+b}
EXERCICE : Sans énoncé
RÉPONSE : 4
EXERCICE : Bon
ÉNONCÉ : 1+1
RÉPONSE : 2`);T('4 problèmes, 1 gardé',B.pb.length===4&&B.exos.length===1,B.pb);
T('texte quelconque',M.lecon('bonjour').pb.length>0);
console.log(n+' contrôles, '+ko+' ratés');process.exit(ko?1:0);
