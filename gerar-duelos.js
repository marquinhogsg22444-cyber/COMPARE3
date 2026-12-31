// Gera uma página por duelo entre os modelos com ficha. Uso: node gerar-duelos.js https://seudominio.com.br
const fs=require('fs'),ler=f=>fs.readFileSync(f,'utf8');
const {P,C}=eval(ler('produtos.js')+';({P:PRODUTOS,C:CONFIG})'),M=eval(ler('js/fichas.js')+';MODELOS');
const site=(process.argv[2]||'https://compare3.com.br').replace(/\/$/,'');
const R=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const itens=M.map(m=>{const p=P.filter(p=>m.modelo.test(p.nome)&&!/kit/i.test(p.nome)).sort((a,b)=>a.preco-b.preco)[0];if(!p)return;
 return{p,m,nome:p.nome.match(/iPhone \d+e?|Galaxy A\d+/i)[0]}}).filter(Boolean);
const slug=s=>s.toLowerCase().replace(/\s+/g,'-'),links=[];
itens.forEach((a,i)=>itens.slice(i+1).forEach(b=>{if(a.p.categoria!==b.p.categoria)return;
 const arq=`duelo-${slug(a.nome)}-ou-${slug(b.nome)}`,t=`${a.nome} ou ${b.nome}: qual levar?`,par=[a,b];
 const campos=[...new Set(par.flatMap(x=>Object.keys(x.m.dados)))];
 const num=(x,k)=>parseInt((x.m.dados[k]||'').replace(/\D/g,''))||0;
 const motivos=x=>{const o=par.find(y=>y!==x),r=[];
  if(x.p.preco<o.p.preco)r.push(`quer pagar menos (${R(o.p.preco-x.p.preco)} de diferença)`);
  if(num(x,'Peso')&&num(o,'Peso')&&num(o,'Peso')-num(x,'Peso')>=10)r.push('prefere um aparelho mais leve');
  if(num(x,'Proteção')>num(o,'Proteção')&&num(o,'Proteção'))r.push('quer mais resistência à água');
  const dupla=y=>(y.m.dados['Câmera']||'').includes('+');if(dupla(x)&&!dupla(o)&&o.m.dados['Câmera'])r.push('quer uma segunda câmera traseira');
  const ios=y=>/iphone/i.test(y.nome);if(ios(x)!==ios(o))r.push(`prefere ${ios(x)?'iOS':'Android'}`);return r};
 const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${t} | Compare3</title><meta name="description" content="Compare preço e ficha de ${a.nome} e ${b.nome}."><link rel="canonical" href="${site}/${arq}"><link rel="stylesheet" href="/css/estilos.css"><link rel="icon" href="/img/icone-v2.svg"></head><body>${ler('partes/topo.html').replace(/src="img/g,'src="/img')}
<main class="w" id="full"><h1>${t}</h1><div class="mais">${par.map(x=>motivos(x).length?`<div class="card"><h3>Leve o ${x.nome} se você</h3><ul>${motivos(x).map(m=>`<li>${m}</li>`).join('')}</ul></div>`:'').join('')}</div>
<div class="card" style="overflow-x:auto;margin-top:12px"><table><tr><th></th><th>${a.nome}</th><th>${b.nome}</th></tr><tr><td>Preço</td>${par.map(x=>`<td><a rel="sponsored noopener" href="${x.p.links.ml}">${R(x.p.preco)}</a></td>`).join('')}</tr>${campos.map(k=>`<tr><td>${k}</td>${par.map(x=>`<td>${x.m.dados[k]||'A confirmar'}</td>`).join('')}</tr>`).join('')}</table></div>
<p>Preços do Mercado Livre consultados em ${C.conferidoEm}; confirme na loja. Podemos receber comissão pelos links de afiliado.</p></main>${ler('partes/rodape.html').replace(/src="img/g,'src="/img')}<script src="/js/qualidade.js"></script></body></html>`;
 fs.writeFileSync(arq+'.html',html);links.push([arq,t])}));
let d=ler('duelos.html').replace(/<!--duelos-->[\s\S]*?<!--\/duelos-->/,'');
d=d.replace('<h2>O que conferir antes de escolher</h2>',`<!--duelos--><h2>Duelos de celulares</h2><ul>${links.map(([a,t])=>`<li><a href="/${a}">${t}</a></li>`).join('')}</ul><!--/duelos--><h2>O que conferir antes de escolher</h2>`);
fs.writeFileSync('duelos.html',d);
let sm=ler('sitemap.xml').replace(/<url><loc>[^<]*\/duelo-[^<]*<\/loc><\/url>/g,'').replace('</urlset>',links.map(([a])=>`<url><loc>${site}/${a}</loc></url>`).join('')+'</urlset>');
fs.writeFileSync('sitemap.xml',sm.replace(/https:\/\/[^\/<]+\.netlify\.app/g,site));
console.log(links.length,'páginas');
