#!/bin/sh
# exemple.js vient de lecons/lecon-0.txt ; apercu.html = tout en un seul fichier, pour essayer sans mise en ligne.
cd "$(dirname "$0")" && node -e '
const f=require("fs"),r=p=>f.readFileSync(p,"utf8");
f.writeFileSync("exemple.js","const EXEMPLE="+JSON.stringify(r("lecons/lecon-0.txt"))+";\n");
let h=r("index.html").replace(/<link rel="(manifest|icon)".*>\n/g,"").replace(/<link rel="stylesheet".*>/,()=>"<style>"+r("style.css")+"</style>").replace(/<script src="(.*?)"><\/script>/g,(_,p)=>"<script>"+r(p)+"</script>");
f.writeFileSync("apercu.html",h)'
