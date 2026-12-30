const NORM=PRODUTOS.map(x=>{const v={...(x.outrasLojas||{}),[x.loja]:x.preco};const m=Object.keys(v).reduce((a,b)=>v[b]<v[a]?b:a,x.loja);
const links={...(x.links||{})};if(x.link&&!links[x.loja])links[x.loja]=x.link;const outras={...v};delete outras[m];return {v,m,links,outras}});
const P=PRODUTOS.map((x,i)=>[x.nome,x.foto,x.precoAntigo,NORM[i].v[NORM[i].m],NORM[i].m,x.categoria,NORM[i].links[NORM[i].m]||'']);
const OUTRAS=NORM.map(x=>x.outras),SIM=PRODUTOS.map(x=>x.fichaSimulada),PARA=PRODUTOS.map(x=>x.paraQuem);
// Título original do anúncio: usa o nome quando o produto não traz o campo
PRODUTOS.forEach(p=>{p.anuncio=p.anuncio||p.nome});
const FICHA=PRODUTOS.map(x=>({itens:x.ficha&&x.ficha.length?x.ficha:null}));
// Posição de um produto pelo nome
const pos=(n,reserva=0)=>{const i=PRODUTOS.findIndex(p=>p.nome===n||p.anuncio===n);return i<0?reserva:i};
const L={ml:'Mercado Livre',sh:'Shopee',am:'Amazon'},$=i=>document.getElementById(i),R=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const busca_loja=p=>({ml:'https://lista.mercadolivre.com.br/'+encodeURIComponent(p[0]),sh:'https://shopee.com.br/search?keyword='+encodeURIComponent(p[0]),am:'https://www.amazon.com.br/s?k='+encodeURIComponent(p[0])})[p[4]];
const url=(p,l)=>{let i=P.indexOf(p);if(i<0)i=P.findIndex(q=>q[0]===p[0]);return (NORM[i]&&NORM[i].links[l])||busca_loja([p[0],'','','',l])};
const AVISO=CONFIG.conferidoEm?'Preços consultados em '+CONFIG.conferidoEm:'Preços de exemplo';
const antes=(p,v)=>p[2]>v;
const rot=t=>t.replace(/"/g,'&quot;');
// ===== Shopee, loja parceira =====
const temSh=x=>!!(x&&x.links&&typeof x.links.sh==='string'&&x.links.sh.trim());
// link de busca não é link de afiliado: sai sem rel="sponsored"
const relDe=u=>String(u).includes('shopee.com.br/search')?'noopener nofollow':'sponsored noopener';
const noNa=l=>(l==='ml'?'no ':'na ')+L[l];
const precos=i=>({...OUTRAS[i],[P[i][4]]:P[i][3]});
// loja do botão principal: Shopee se houver links.sh; senão, a de sempre
const lojaPrincipal=i=>temSh(PRODUTOS[i])?'sh':P[i][4];
const seloSh='<span class="selo-parceira">Loja parceira</span>';
const btShopee=(p,extra='')=>{const u=url(p,'sh');return `<a class="bt bt-sh ${extra}" href="${rot(u)}" target="_blank" rel="${relDe(u)}" aria-label="Ver na Shopee: ${rot(p[0])}">Ver na Shopee</a>${seloSh}`};
// As outras duas lojas: preço se houver, link do anúncio se houver, senão busca pelo nome
const outrasDe=(i,p,v,m)=>`<div class="of-outras">${Object.keys(L).filter(l=>l!==m).map(l=>{const tem=NORM[i].links[l],acao=v[l]?R(v[l]):tem?'Ver preço':'Pesquisar',u=url(p,l),titulo=m==='sh'?'Comparar '+noNa(l):L[l];return `<a href="${rot(u)}" target="_blank" rel="${relDe(u)}" aria-label="${acao}: ${rot(p[0])}, ${L[l]}"><b>${titulo}</b><span>${acao}</span></a>`}).join('')}</div>`;
const card=p=>{const i=P.indexOf(p),v=precos(i),m=Object.keys(L).filter(l=>v[l]).reduce((x,y)=>v[y]<v[x]?y:x,p[4]),sh=temSh(PRODUTOS[i]),pl=sh?'sh':m;
// com Shopee, o preço grande é o da Shopee (se houver); nunca se mostra preço de outra loja como se fosse dela
const lp=sh&&v.sh?'sh':m,pr=v[lp],varias=Object.values(v).filter(Boolean).length>1;
const onde=!sh?(varias?'Menor preço: '+L[m]:'Preço '+noNa(m)):lp!=='sh'?'Preço '+noNa(lp):m!=='sh'&&v[m]<pr?`Preço na Shopee. Mais barato ${noNa(m)}: ${R(v[m])}`:'Preço na Shopee';
const cta=pl==='sh'?btShopee(p,'of-cta'):`<a class="bt of-cta" aria-label="Ver oferta de ${rot(p[0])} ${noNa(m)}" href="${rot(url(p,m))}" target="_blank" rel="sponsored noopener">Ver oferta</a>`;
return `<div class="card of-c${sh?' tem-sh':''}"><div class="selos"><span class="tag cat">${p[5]}</span>${sh?'<span class="tag of-sh">Oferta Shopee</span>':''}${antes(p,pr)?`<span class="tag off">-${Math.round(100-pr/p[2]*100)}%</span>`:''}</div><a class="of-ver" href="#${slug(p)}"><div class="foto"><img loading="lazy" decoding="async" src="${p[1]}" alt="${rot(p[0])}" width="200" height="200"></div><b>${p[0]}</b></a><div>${antes(p,pr)?`<s>${R(p[2])}</s> `:''}<span class="preco">${R(pr)}</span>${antes(p,pr)?`<div class="of-eco">Você economiza ${R(p[2]-pr)}</div>`:''}</div><div class="of-onde">${onde}</div>${cta}${outrasDe(i,p,v,pl)}${P.some(q=>q!==p&&q[5]===p[5])?`<button type="button" class="duelar of-du" data-p="${i}">Duelar</button>`:''}</div>`};
const menor=p=>Math.min(p[3],...Object.values(OUTRAS[P.indexOf(p)]||{}));
const desc=p=>antes(p,menor(p))?1-menor(p)/p[2]:0;
// Mostra 8 produtos por vez, com o botão "Mostrar mais". A contagem volta a 8 quando a lista muda.
function paginar(id,lista,n=8){const el=$(id);el.innerHTML=lista.slice(0,n).map(card).join('');
let b=$(id+'-mais');if(!b){b=document.createElement('button');b.type='button';b.id=id+'-mais';b.className='bt of-mais';el.after(b)}
b.textContent='Mostrar mais';b.hidden=lista.length<=n;b.onclick=()=>paginar(id,lista,n+8)}
let cat='Todas',busca='';
// acha as palavras em qualquer ordem, no nome ou na categoria
function achou(p,q){const n=x=>norm(x).replace(/(\d) ?gb\b/g,'$1gb'),s=n(p[0]+' '+p[5]);return n(q).split(/\s+/).every(w=>s.includes(w))}
function ofertas(){$('cats').innerHTML=['Todas',...new Set(P.map(p=>p[5]))].map(c=>`<button class="tag ${c===cat?'bt':''}" data-c="${c}">${c}</button> `).join('');
const f=P.filter(p=>(cat==='Todas'||p[5]===cat)&&achou(p,busca));const o=$('ord').value;if(o)f.sort((x,y)=>o==='p'?menor(x)-menor(y):desc(y)-desc(x));else f.sort((x,y)=>temSh(PRODUTOS[P.indexOf(y)])-temSh(PRODUTOS[P.indexOf(x)]));paginar('lista',f);if(!f.length)$('lista').innerHTML=(P.length?'<p>Nenhum produto encontrado. Tente outro nome.</p>':'<p>Estamos atualizando as ofertas. Volte em breve.</p>')}
$('cats').onclick=e=>{if(e.target.dataset.c){cat=e.target.dataset.c;busca='';ofertas()}};
$('form').onsubmit=e=>{e.preventDefault();busca=$('q').value.trim().toLowerCase();cat='Todas';ofertas();location.hash='ofertas'};
$('top').innerHTML=[...P].sort((x,y)=>desc(y)-desc(x)).slice(0,8).map(card).join('')||'<p>Estamos atualizando as ofertas. Volte em breve.</p>';
$('top').insertAdjacentHTML('afterend','<a class="bt of-mais" href="#ofertas" id="ver-todas">Ver todas as ofertas</a>');
$('ver-todas').onclick=()=>{cat='Todas';busca='';ofertas()};
const op=P.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('');$('a').innerHTML=$('b').innerHTML=op;$('a').value=pos("AirPods Pro (2ª geração)",0);$('b').value=pos("JBL Wave Buds",1);
const lado=(p,n)=>{const i=P.indexOf(p),v=precos(i),pl=lojaPrincipal(i),lp=v[pl]?pl:p[4],sh=pl==='sh';
const nota=!sh?'':lp!=='sh'?`<p>Preço ${noNa(lp)}</p>`:p[4]!=='sh'&&p[3]<v.sh?`<p>Mais barato ${noNa(p[4])}: ${R(p[3])}</p>`:'';
const cta=sh?`${btShopee(p)}<div class="outras-lojas"><span>Outras lojas</span>${outrasDe(i,p,v,'sh')}</div>`:`<a class="loj" href="${rot(p[6]||busca_loja(p))}" target="_blank" rel="sponsored noopener">Ver oferta ${noNa(p[4])} ›</a>`;
return `<div class="prod"><div class="pf"><span class="bt">Produto ${n}</span><img loading="lazy" decoding="async" src="${p[1]}" alt="${rot(p[0])}" width="200" height="200"></div><div><h3>${p[0]}</h3><div class="preco" style="font-size:1.9rem">${R(v[lp])}</div>${nota}${cta}</div></div>`};
function duelo(){if(P.length<2){$('ring').innerHTML='<p>Os duelos voltam assim que os produtos chegarem.</p>';return}['a','b'].forEach(k=>{if(document.activeElement!==$('i'+k))$('i'+k).value=P[$(k).value][0]});full();const x=P[$('a').value],y=P[$('b').value],d=Math.abs(x[3]-y[3]);$('ring').innerHTML=lado(x,'A')+'<span class="vs">VS</span>'+lado(y,'B');
$('res').textContent=x===y?'Escolha dois produtos diferentes.':x[5]!==y[5]?'Escolha produtos da mesma categoria.':d?`Diferença de ${R(d)} (${Math.round(d/Math.max(x[3],y[3])*100)}%) a favor de ${(x[3]<y[3]?x:y)[0]}`:'Empate no preço.'}
$('ord').onchange=ofertas;$('a').onchange=$('b').onchange=duelo;
$('ver-comp').onclick=e=>{e.preventDefault();$('full').scrollIntoView({behavior:'smooth'})};
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
['a','b'].forEach(k=>{const inp=$('i'+k),box=$('l'+k),sel=$(k);let achados=[];
const fechar=()=>{box.hidden=true;inp.setAttribute('aria-expanded','false')};
const escolher=i=>{sel.value=i;inp.value=P[i][0];$('aviso').textContent='';fechar();duelo();window.escolheu&&window.escolheu(k)};
const abrir=q=>{const termos=norm(q).split(/\s+/).filter(Boolean);achados=P.map((p,i)=>i).filter(i=>termos.every(t=>norm(P[i][0]+' '+P[i][5]).includes(t)));
box.innerHTML=achados.map(i=>`<button type="button" data-i="${i}"><img src="${P[i][1]}" alt="">${P[i][0]}<small>${P[i][5]}</small></button>`).join('')||'<p>Ainda não temos esse produto. Escolha outro nome.</p>';box.hidden=false;inp.setAttribute('aria-expanded','true')};
inp.value=(P[sel.value]||[''])[0];
inp.onfocus=()=>{inp.select();abrir('')};inp.oninput=()=>abrir(inp.value);
inp.onkeydown=e=>{if(e.key==='Enter'&&achados.length){escolher(achados[0]);inp.blur()}if(e.key==='Escape')inp.blur()};
box.onmousedown=e=>e.preventDefault();box.onclick=e=>{const b=e.target.closest('[data-i]');if(b){escolher(+b.dataset.i);inp.blur()}};
inp.onblur=()=>{fechar();inp.value=(P[sel.value]||[''])[0]}});
document.querySelectorAll('[data-como]').forEach(a=>a.onclick=e=>{e.preventDefault();location.hash='inicio';setTimeout(()=>$('como').scrollIntoView({behavior:'smooth'}),60)});
document.querySelectorAll('[data-ir]').forEach(a=>a.onclick=e=>{e.preventDefault();$('escolha').scrollIntoView({behavior:'smooth'})});
// Notas e fichas inventadas ficam desligadas (CONFIG.simulacao).
const SIMULACAO=CONFIG.simulacao;
function specs(i){const reais=(FICHA[i]||{}).itens||[];return SIMULACAO&&SIM[i]?[...reais,...['Conexão','Alimentação','Peso','Garantia'].map((n,k)=>[n+' (simulado)',SIM[i][k]])]:reais}
const aval=(i,l)=>SIMULACAO?{nota:4.4+(i*3+'mshaml'.length+Object.keys(L).indexOf(l))%6/10,qtd:300+(i*37+Object.keys(L).indexOf(l)*53)%17*110}:null;
const nota=n=>'★ '+n.toFixed(1).replace('.',',');
function media(i){if(!SIMULACAO)return null;const v=Object.keys(L).map(l=>aval(i,l)),q=v.reduce((t,x)=>t+x.qtd,0);return {qtd:q,nota:v.reduce((t,x)=>t+x.nota*x.qtd,0)/q}}
function full(){const i=+$('a').value,j=+$('b').value,x=P[i],y=P[j];$('ver-comp').hidden=x===y||x[5]!==y[5]||PRODUTOS[i].tipo!==PRODUTOS[j].tipo;if($('ver-comp').hidden){$('full').innerHTML='';return}
const nome=p=>`<th>${p[0]}</th>`,linha=(t,a,b,va,vb)=>`<tr><td>${t}</td><td class="${va?'v':''}">${a}</td><td class="${vb?'v':''}">${b}</td></tr>`;
const preco=(p,l)=>({...OUTRAS[P.indexOf(p)],[p[4]]:p[3]})[l];
const loja=(p,l)=>{const k=P.indexOf(p),u=url(p,l),sh=temSh(PRODUTOS[k]),destaque=l==='sh'&&lojaPrincipal(k)==='sh';
const acao=destaque?'Ver na Shopee':sh?'Comparar':preco(p,l)?'Comprar ›':NORM[k].links[l]?'Ver preço':'Pesquisar';
const texto=preco(p,l)?`${R(preco(p,l))}<br><small>${acao}</small>`:acao;
return `<a${destaque?' class="cel-sh"':''} href="${rot(u)}" target="_blank" rel="${relDe(u)}">${texto}</a>${destaque?seloSh:''}`};
const temParceira=temSh(PRODUTOS[i])||temSh(PRODUTOS[j]),ordem=temParceira?['sh','ml','am']:Object.keys(L);
const mx=media(i),my=media(j),sx=specs(i),sy=specs(j),val=(s,n)=>(s.find(r=>r[0]===n)||[n,'—'])[1];
$('full').innerHTML=`<h2>Comparativo completo</h2><div class="card pg-tab"><table><tr><th></th>${nome(x)}${nome(y)}</tr>
${linha('Menor preço',R(menor(x)),R(menor(y)),menor(x)<menor(y),menor(y)<menor(x))}
${ordem.map(l=>linha(l==='sh'&&temParceira?'<b class="nome-sh">Shopee</b>':L[l],loja(x,l),loja(y,l))).join('')}
${mx?linha('Nota média',nota(mx.nota),nota(my.nota),nota(mx.nota)>nota(my.nota),nota(my.nota)>nota(mx.nota)):''}
${mx?linha('Total de avaliações',mx.qtd.toLocaleString('pt-BR'),my.qtd.toLocaleString('pt-BR')):''}
${mx?Object.keys(L).map(l=>linha('Avaliação: '+L[l],nota(aval(i,l).nota)+' ('+aval(i,l).qtd+')',nota(aval(j,l).nota)+' ('+aval(j,l).qtd+')')).join(''):''}
${[...new Set([...sx,...sy].map(r=>r[0]))].map(n=>linha(n,val(sx,n),val(sy,n))).join('')}
</table>${SIMULACAO?'<small>Avaliações e itens marcados como simulado são inventados.</small>':''}</div>`}
function paraQuem(i){const t=PARA[i];if(!t)return '<p>Texto a preencher.</p>';const lista=a=>'<ul>'+a.map(x=>`<li>${x[0].toUpperCase()+x.slice(1)}</li>`).join('')+'</ul>';
return `<p><b>${t[0]}</b></p><p>${t[3].map(x=>`<span class="tag cat">${x}</span>`).join(' ')}</p><div class="pg-para"><div class="card"><b>✅ Boa escolha se você</b>${lista(t[1])}</div><div class="card"><b>⚠️ Melhor procurar outro se você</b>${lista(t[2])}</div></div><div class="card lado" style="margin-top:12px"><span><b>Antes de comprar:</b> ${t[4]}</span></div><small>Textos de exemplo, a revisar.</small>`}
function slug(p){return 'produto-'+p[0].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function produto(p){const i=P.indexOf(p),f=FICHA[i]||{},v={...OUTRAS[i],[p[4]]:p[3]},m=menor(p),ls=Object.keys(L).filter(l=>v[l]),loja=ls.find(l=>v[l]===m),rivais=P.filter(q=>q!==p&&q[5]===p[5]);
const pl=temSh(PRODUTOS[i])?'sh':loja,sh=pl==='sh',pg=sh&&v.sh?v.sh:m,lp=sh&&v.sh?'sh':loja;
const nota=!sh?'':lp!=='sh'?`<div class="of-onde">Preço ${noNa(lp)}</div>`:m<pg?`<div class="of-onde">Preço na Shopee. Mais barato ${noNa(loja)}: ${R(m)}</div>`:'<div class="of-onde">Preço na Shopee</div>';
const lojasPg=sh?`${btShopee(p)}${outrasDe(i,p,v,'sh')}`:`${ls.map(l=>`<a class="of-lj${v[l]===m?' min':''}" href="${rot(url(p,l))}" target="_blank" rel="${relDe(url(p,l))}"><span>${L[l]}</span><span>${R(v[l])} ›</span></a>`).join('')}<a class="bt" href="${rot(url(p,loja))}" target="_blank" rel="sponsored noopener">Ver ${noNa(loja)} →</a>`;
$('pg').innerHTML=`<p><a href="#ofertas">‹ Todas as ofertas</a></p><div class="card pg-topo"><div class="foto"><img loading="lazy" decoding="async" src="${p[1]}" alt="${rot(p[0])}" width="200" height="200" loading="lazy" decoding="async"></div><div><span class="tag cat">${p[5]}</span><h1>${p[0]}</h1>${antes(p,pg)?`<s>${R(p[2])}</s> `:''}<span class="preco">${R(pg)}</span>${antes(p,pg)?`<div class="of-eco">Você economiza ${R(p[2]-pg)}</div>`:''}${nota}${lojasPg}</div></div>
<h2>Concorrentes</h2>${rivais.length?`<div class="grid">${rivais.map(q=>`<div class="card"><a class="of-ver" href="#${slug(q)}"><div class="foto"><img src="${q[1]}" alt="${rot(q[0])}" width="200" height="200" loading="lazy" decoding="async"></div><b>${q[0]}</b></a><span class="preco">${R(menor(q))}</span>${lojaPrincipal(P.indexOf(q))==='sh'?`<small>${temSh(PRODUTOS[P.indexOf(q)])?'Menor preço entre as lojas':'Preço na Shopee'}</small>${btShopee(q)}`:''}<button type="button" class="bt pg-duelo" style="margin-top:auto" data-a="${i}" data-b="${P.indexOf(q)}">Duelar com este</button></div>`).join('')}</div>`:'<p>Ainda não há concorrente nesta categoria. <a href="#ofertas">Ver outras ofertas</a></p>'}`}
$('pg').onclick=e=>{const b=e.target.closest('.pg-duelo');if(!b)return;location.hash='duelos';
setTimeout(()=>{const t=$('d3play');if(t)t.click();for(const k of ['a','b']){$(k).value=b.dataset[k];$('i'+k).value=P[b.dataset[k]][0]}duelo();if(window.escolheu){window.escolheu('a');window.escolheu('b')}$('ring').scrollIntoView({block:'center'})},100)};
let menu=null;
const secaoDe=a=>a.dataset.r;
function marcar(h){if(menu&&secaoDe(menu)!==h)menu=null;document.querySelectorAll('header nav a').forEach(a=>a.className=(menu?a===menu:a.dataset.r===h&&!a.hasAttribute('data-x'))?'on':'')}
document.querySelectorAll('header nav a').forEach(a=>a.addEventListener('click',()=>{menu=a;marcar(secaoDe(a))}));
const TITULOS={"inicio": "Compare3 — Compare produtos antes de comprar", "duelos": "Duelos: compare celulares, fones, som e air fryer | Compare3", "ofertas": "Ofertas com desconto no Mercado Livre | Compare3", "guias": "Guias de compra — Fone, celular e descontos | Compare3", "guia-fones": "Como escolher um fone de ouvido — Guia Compare3", "guia-celulares": "Como escolher um celular — Guia Compare3", "guia-descontos": "Como saber se o desconto é real — Guia Compare3", "sobre": "Sobre o Compare3", "contato": "Contato | Compare3", "editorial": "Política Editorial e de Preços | Compare3", "acessibilidade": "Acessibilidade | Compare3", "mapa-do-site": "Mapa do Site | Compare3", "privacidade": "Política de Privacidade | Compare3", "cookies": "Política de Cookies | Compare3", "direitos": "Seus Direitos (LGPD) | Compare3", "seguranca": "Segurança e Prevenção de Golpes | Compare3", "termos": "Termos de Uso | Compare3", "publicidade": "Política de Publicidade e AdSense | Compare3", "afiliados": "Divulgação de Afiliados | Compare3", "compras": "Compras, Trocas e Devoluções | Compare3", "direitos-autorais": "Direitos Autorais e Marcas | Compare3", "analises": "Análises e comparativos | Compare3", "analise-fones": "AirPods Pro 2 ou JBL Wave Buds: quando vale pagar mais? | Compare3", "analise-celulares": "iPhone 15 ou Redmi Note 13: para quem cada um faz sentido | Compare3", "analise-som": "JBL Flip 6 ou Echo Dot: depende de onde você vai ouvir | Compare3"};
function rota(){let r=location.hash.slice(1)||location.pathname.replace(/^\/|\.html$/g,'')||'inicio';if(r==='index')r='inicio';
if(!['inicio','duelos','ofertas','como'].includes(r)&&TITULOS[r]){location.replace('/'+r);return}
const pr=P.find(p=>slug(p)===r);if(pr)produto(pr);const h=pr?'produto':['duelos','ofertas'].includes(r)?r:'inicio';
document.title=pr?pr[0]+' | Compare3':TITULOS[h];
if(!pr&&location.protocol.startsWith('http'))history.replaceState(null,'',h==='inicio'?'/':'/'+h);
document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==h);marcar(h.startsWith('analise')?'analises':h);scrollTo(0,0);if(r==='como')setTimeout(()=>$('como').scrollIntoView(),60)}
document.querySelectorAll('[data-cfg]').forEach(e=>{const v=CONFIG[e.dataset.cfg];if(v)e.textContent=v;else if(e.dataset.cfg==='documento'&&CONFIG.responsavel)e.previousSibling.textContent='',e.remove()});
if(CONFIG.conferidoEm)$('aviso-preco').textContent=PRODUTOS.length?(PRODUTOS.some(p=>p.consultadoEm)?'Veja a data da consulta em cada produto':AVISO)+'. Confirme o valor na loja.':'Confira sempre o preço na loja.';
if(CONFIG.conferidoEm)document.querySelectorAll('[data-real]').forEach(e=>e.textContent=e.dataset.real);
addEventListener('hashchange',rota);addEventListener('popstate',rota);addEventListener('pageshow',e=>{if(e.persisted)rota()});
document.addEventListener('click',e=>{const a=e.target.closest('a[data-r]');if(!a||e.ctrlKey||e.metaKey||!['inicio','duelos','ofertas'].includes(a.dataset.r))return;e.preventDefault();if(!a.hasAttribute('data-como'))location.hash=a.dataset.r});
ofertas();duelo();rota();
;
(()=>{
if(P.length<2)return;
const ring=$('ring'),win=$('d3win')||document.createElement('p'),btn=document.createElement('button');
win.id='d3win';win.setAttribute('role','status');ring.after(win);
btn.type='button';btn.id='d3play';btn.className='bt';btn.textContent='Novo duelo';ring.before(btn);
const feito={a:false,b:false};
const limpar=k=>{const i=$('i'+k);if(!feito[k]){i.value='';i.placeholder='Escolha o '+(k==='a'?'primeiro':'segundo')+' produto'}};
const desenhar=novo=>{
const c=ring.querySelectorAll('.prod'),vs=ring.querySelector('.vs'),x=P[$('a').value],y=P[$('b').value],ambos=feito.a&&feito.b;
['a','b'].forEach((k,i)=>{c[i].className='prod';c[i].dataset.n=i?'segundo':'primeiro';if(!feito[k])c[i].classList.add('vazio')});
vs.className='vs'+(ambos?'':' espera');
if(novo){void ring.offsetWidth;c[novo==='a'?0:1].classList.add('entra-'+novo);if(ambos)vs.classList.add('entra-vs')}
$('res').style.visibility=ambos?'':'hidden';win.textContent='';
clearTimeout(desenhar.t);
if(ambos&&x!==y&&x[5]===y[5])desenhar.t=setTimeout(()=>{
if(x[3]===y[3])win.textContent='Empate no preço';else{const i=x[3]<y[3]?0:1;c[i].classList.remove('entra-a','entra-b');c[i].classList.add('vence');win.textContent='Menor preço: '+(i?y:x)[0]}},1400)};
window.escolheu=k=>{feito[k]=true;desenhar(k);setTimeout(()=>limpar(k==='a'?'b':'a'));ring.parentElement.scrollIntoView({behavior:'smooth',block:'center'})};
['a','b'].forEach(k=>$('i'+k).addEventListener('blur',()=>limpar(k)));
btn.onclick=()=>{feito.a=feito.b=false;limpar('a');limpar('b');desenhar();$('ia').scrollIntoView({behavior:'smooth',block:'center'})};
limpar('a');limpar('b');desenhar();
})();
;
document.addEventListener('click',e=>{const b=e.target.closest('.duelar');if(!b)return;const i=+b.dataset.p;
location.hash='duelos';
setTimeout(()=>{$('d3play').click();$('a').value=i;$('ia').value=P[i][0];duelo();window.escolheu('a')},80)});
;
(()=>{
const irOfertas=(c,t)=>{cat=c;busca=t;$('q').value=t;ofertas();location.hash='ofertas'};
const form=$('form'),sug=document.createElement('div'),at=document.createElement('div');
sug.id='sug';sug.hidden=true;at.id='atalhos';form.after(sug,at);
at.innerHTML=[...new Set(P.map(p=>p[5]))].map(c=>`<button type="button" data-c="${c}">${c}</button>`).join('');
at.onclick=e=>{const c=e.target.dataset.c;if(c)irOfertas(c,'')};
$('q').addEventListener('input',()=>{const t=norm($('q').value.trim());const r=t?P.filter(p=>achou(p,t)).slice(0,5):[];
sug.innerHTML=r.map(p=>`<button type="button" data-i="${P.indexOf(p)}"><img loading="lazy" decoding="async" src="${p[1]}" alt="">${p[0]}<b>${R(p[3])}</b></button>`).join('');sug.hidden=!r.length});
sug.onclick=e=>{const b=e.target.closest('[data-i]');if(b){sug.hidden=true;irOfertas('Todas',P[b.dataset.i][0].toLowerCase())}};
addEventListener('hashchange',()=>sug.hidden=true);
})();
;
(()=>{
const fx=f=>{paginar('fx',P.filter(p=>(menor(p)<=500?0:menor(p)<=1500?1:2)===f))};
$('faixas').onclick=e=>{const f=e.target.dataset.f;if(f===undefined)return;[...$('faixas').children].forEach(b=>b.setAttribute('aria-pressed',b===e.target));fx(+f)};fx(0);
// DUELOS PRONTOS: até 4, do mesmo tipo e com os preços mais próximos, sem repetir produto
// não duela o mesmo produto com títulos quase iguais, nem kits
const distintos=(x,y)=>{if(/\bkit\b/i.test(x+' '+y))return false;const p=s=>new Set(s.toLowerCase().split(/\s+/)),a=p(x),b=p(y),n=[...a].filter(w=>b.has(w)).length;return n/(a.size+b.size-n)<0.6};
const pares=[],usados=new Set();
P.flatMap((x,a)=>P.map((y,b)=>[a,b]).filter(([,b])=>b>a&&PRODUTOS[a].tipo&&PRODUTOS[a].tipo===PRODUTOS[b].tipo&&menor(P[a])!==menor(P[b])&&distintos(P[a][0],P[b][0])))
.sort((u,v)=>{const r=([a,b])=>Math.max(menor(P[a]),menor(P[b]))/Math.min(menor(P[a]),menor(P[b]));return r(u)-r(v)})
.forEach(([a,b])=>{if(pares.length<4&&!usados.has(a)&&!usados.has(b)){usados.add(a).add(b);pares.push(menor(P[a])>=menor(P[b])?[a,b]:[b,a])}});
$('dp').innerHTML=pares.map(([a,b])=>{const d=Math.abs(menor(P[a])-menor(P[b]));
const lado=i=>`<span class="dp-p${d&&menor(P[i])===Math.min(menor(P[a]),menor(P[b]))?' min':''}"><img src="${P[i][1]}" alt=""><span>${P[i][0]}</span><strong>${R(menor(P[i]))}</strong></span>`;
return `<button type="button" class="pronto" data-a="${a}" data-b="${b}"><b class="dp-t">${PRODUTOS[a].tipo}: qual levar?</b><span class="dp-g">${lado(a)}<i class="dp-vs">VS</i>${lado(b)}</span><span class="dp-d">${d?`${P[b][0]} sai ${R(d)} mais barato`:'Mesmo preço'}</span><span class="bt">Ver duelo →</span></button>`}).join('');
$('pop').innerHTML=$('dp').innerHTML;
$('pop').onclick=$('dp').onclick=e=>{const c=e.target.closest('.pronto');if(!c)return;location.hash='duelos';
const por=(k,i)=>{$(k).value=i;$('i'+k).value=P[i][0];duelo();window.escolheu(k)};
setTimeout(()=>{$('d3play').click();por('a',+c.dataset.a);setTimeout(()=>por('b',+c.dataset.b),1200)},80)};
})();
;
document.addEventListener('click',e=>{const n=e.target.closest('[data-alvo]');if(n){$(n.dataset.alvo).scrollIntoView({behavior:'smooth'});return}
const c=e.target.closest('.du-ir');if(!c)return;const a=pos(c.dataset.a,-1),b=pos(c.dataset.b,-1);if(a<0||b<0)return;
const por=(k,i)=>{$(k).value=i;$('i'+k).value=P[i][0];duelo();window.escolheu(k)};$('d3play').click();por('a',a);setTimeout(()=>por('b',b),600)});
;
(()=>{
if(P.length<2)return;
const ring=$('ring');let atual={},parado=false,ate=0;
const sorte=l=>l[Math.floor(Math.random()*l.length)];
const temPar=i=>P.some((q,j)=>j!==i&&q[5]===P[i][5]);
function pintar(trocar){
const c=ring.querySelectorAll('.prod');if(c.length<2)return;
const vazio=[...c].map(e=>e.classList.contains('vazio'));
let fixo=null;if(vazio[0]!==vazio[1])fixo=+$(vazio[0]?'b':'a').value;
['a','b'].forEach((k,n)=>{
const el=c[n];if(!vazio[n])return;
let l=P.map((p,i)=>i).filter(i=>fixo===null?temPar(i):i!==fixo&&P[i][5]===P[fixo][5]);
if(fixo===null&&n===1&&atual.a!==undefined)l=l.filter(i=>i!==atual.a&&P[i][5]===P[atual.a][5]);
if(!l.length){el.classList.remove('sug');delete atual[k];return}
const serve=l.includes(atual[k]);
if(trocar||!serve){const outros=l.filter(i=>i!==atual[k]);atual[k]=sorte(outros.length?outros:l)}
const i=atual[k];let s=el.querySelector('.sg');
if(!s){s=document.createElement('div');s.className='sg';el.append(s)}
if(s.dataset.i!==String(i)){s.dataset.i=i;s.innerHTML=`<em>Sugestão</em><img src="${P[i][1]}" alt="${rot(P[i][0])}"><b>${P[i][0]}</b><button type="button" class="bt" data-k="${k}">Ver informações</button>`}
el.classList.add('sug')})}
ring.addEventListener('click',e=>{const b=e.target.closest('.sg button');if(!b)return;const k=b.dataset.k,i=atual[k];
$(k).value=i;$('i'+k).value=P[i][0];duelo();window.escolheu(k)});
const escolheu=window.escolheu;window.escolheu=k=>{escolheu(k);pintar(true)};
$('d3play').addEventListener('click',()=>{atual={};pintar(true)});
ring.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')parado=true});ring.addEventListener('pointerleave',()=>parado=false);
ring.addEventListener('pointerdown',()=>ate=Date.now()+8000);
pintar(true);
setInterval(()=>{if(!parado&&Date.now()>ate&&!document.hidden&&!ring.closest('[hidden]')&&!matchMedia('(prefers-reduced-motion:reduce)').matches)pintar(true)},3500);
})();
;
(()=>{
const cats=[...new Set(P.map(p=>p[5]))];
const montar=(id,duelo)=>{const el=$(id);if(!el)return;
el.innerHTML='<div class="du-cats">'+cats.map((c,i)=>`<button type="button" class="tag" data-k="${i}">${c}</button>`).join('')+'</div>'+cats.map((c,i)=>`<div id="${id}-${i}" style="scroll-margin-top:130px"><h3>${c}</h3><div class="grid" id="${id}-g${i}"></div></div>`).join('');
cats.forEach((c,i)=>paginar(id+'-g'+i,P.filter(p=>p[5]===c),4));
el.querySelector('.du-cats').onclick=e=>{const k=e.target.dataset.k;if(k)$(id+'-'+k).scrollIntoView({behavior:'smooth'})}};
montar('cat-inicio');montar('cat-duelos');

})();
