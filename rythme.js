// Rythme propre à chaque personne et à chaque sujet. Aucun nombre de répétitions n'est fixé d'avance.
// r = la personne : n = réussites de suite nécessaires, f = vitesse à laquelle les révisions s'espacent.
// p = un exercice ou une formule : s = réussites de suite, j = écart en jours (0 = encore en apprentissage), x = besoin en plus pour ce sujet.
const R={
  // Points de départ seulement. Ensuite, ce sont les résultats qui décident.
  DEPART:{beaucoup:{n:7,f:1.4},moyen:{n:4,f:1.9},peu:{n:2,f:2.5}},
  neuf:()=>({s:0,j:0,x:0,ok:0,ko:0,d:''}),
  // Jamais raté = moins de répétitions. Déjà su puis oublié (av) = la moitié : on réapprend plus vite. Un exercice sans autres nombres ne se répète que 2 fois le même jour.
  besoin(r,p,fixe){const b=Math.max(1,Math.round((r.n+p.x)*(p.av?.5:p.ko?1:.6)));return fixe?Math.min(2,b):b},
  noter(r,p,ok,jour,fixe){
    const b=(v,a,z)=>Math.min(z,Math.max(a,v));
    if(ok){p.ok++;
      if(!p.j){p.s++;if(p.s>=R.besoin(r,p,fixe)){p.j=p.av||1;p.d=jour(p.j);p.s=0}}
      else if(p.d<=jour(0)){p.j=b(Math.max(p.j+1,Math.round(p.j*r.f)),1,180);p.d=jour(p.j);p.x=b(p.x-1,-r.n+1,40);r.n=b(r.n-.1,1,20);r.f=b(r.f+.03,1.15,4)}
    }else{p.ko++;
      if(p.j){p.av=Math.max(1,Math.floor(p.j/2));p.j=0;p.s=0;p.x=b(p.x+1,-20,40);r.n=b(r.n+.3,1,20);r.f=b(r.f-.2,1.15,4)}
      else{p.s=Math.floor(p.s/2);p.x=b(p.x+.5,-20,40)}
      p.d=jour(0)}
    return p},
  // Après combien d'autres questions il revient dans la séance.
  ecart:p=>Math.min(1+p.s,6)
};
if(typeof module!=='undefined')module.exports=R;
