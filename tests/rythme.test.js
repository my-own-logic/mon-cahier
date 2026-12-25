// Élèves simulés sur 60 jours : chacun apprend et oublie à sa vitesse. On compte les répétitions que l'application donne.
const R=require('../rythme.js');let ko=0;const T=(n,c)=>{console.log(c?'ok':'KO',n);if(!c)ko++};
let g=1;const al=()=>(g=(g*16807)%2147483647)/2147483647;
// Mémoire : la trace m s'efface avec les jours ; chaque révision réussie la rend plus durable (stabilité S).
const eleve=(dep,app,S0,gain)=>{let tot=0,fin=0,max=0;const r={...R.DEPART[dep]},n=60;
  for(let k=0;k<n;k++){let p=R.neuf(),m=0,der=0,S=S0,t=0;for(let j=0;j<60;j++){const jour=(d=0)=>String(j+d).padStart(5,'0');if(p.d>jour())continue;const rev=p.j;m*=Math.exp(-(j-der)/S);der=j;let c=0,prem=true;
      do{const ok=al()<.15+.84*m;if(prem&&rev&&ok)S*=gain;prem=false;m=m+(1-m)*app;R.noter(r,p,ok,jour,false);t++;c++}while(!p.j&&c<150)}
    m*=Math.exp(-(60-der)/S);fin+=.15+.84*m;tot+=t;max=Math.max(max,t)}
  return{rep:Math.round(tot/n*10)/10,max,su:Math.round(fin/n*100),n:Math.round(r.n*10)/10,f:Math.round(r.f*100)/100}};
const v=eleve('moyen',.6,12,2),l=eleve('moyen',.08,4,1.5),lb=eleve('beaucoup',.08,4,1.5),vb=eleve('beaucoup',.6,12,2);
console.log({'apprend vite':v,'apprend lentement':l,'lentement, départ beaucoup':lb,'vite, départ beaucoup':vb});
T('même départ : l’élève lent reçoit au moins 2 fois plus de répétitions',l.rep>2*v.rep);T('raisonnable : moins de 5 par jour et par sujet en moyenne',l.rep<300);T('le réglage suit : besoin plus grand pour l’élève lent',l.n>v.n+1);T('un mauvais départ se corrige vers le bas',vb.n<R.DEPART.beaucoup.n);
T('l’élève lent finit par savoir',l.su>=60);
const j=()=>'0',p=R.neuf(),r={...R.DEPART.beaucoup};let c=0;while(!p.j&&c<999){R.noter(r,p,c%2===0,d=>String(d||0),false);c++}T('pas de plafond : une réussite sur deux, il continue ('+c+')',c>=100);
process.exit(ko?1:0);
