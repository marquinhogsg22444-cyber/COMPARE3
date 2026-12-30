// Resposta do duelo: diferença de preço, dados do anúncio e escolha por prioridade
(()=>{const res=document.getElementById('res');if(!res||!document.getElementById('ring'))return;
const box=document.createElement('div');box.id='veredito';box.setAttribute('aria-live','polite');res.before(box);
const num=s=>parseFloat(s.replace(',','.'));
// Fichas conferidas em 26/12/2026. Para adicionar um modelo, copie um bloco.
const FICHAS=[
{re:/iPhone 15 \((128|256) GB\)/i,v:{'Tela':'6,1','Câmera':'48','Peso':'171'},fontes:[['Vodafone','https://deviceguides.vodafone.co.uk/apple/iphone-15-ios-27/specifications'],['Exame','https://exame.com/tecnologia/examelab/iphone-15-16-ou-17-veja-a-comparacao-dos-ultimos-modelos-da-apple/'],['Techload','https://techload.com.br/?p=4017']]},
{re:/Galaxy.?A57/i,v:{'Tela':'6,7','Bateria':'5000','Peso':'179'},fontes:[['Samsung','https://www.samsung.com/br/business/smartphones/galaxy-a/galaxy-a57-5g-sm-a576bzafleb/'],['Zoom','https://www.zoom.com.br/celular/deumzoom/galaxy-a57-vs-galaxy-a56']]}];
const ficha=x=>FICHAS.find(f=>f.re.test(x.anuncio));
const campos=[
['Peso',/(?!)/,' g',0],
['Armazenamento',/\b(64|128|256|512) ?GB/i,' GB',1],
['Memória RAM',/(\d+) ?GB (?:de )?RAM/i,' GB',1],
['Tela',/(?:tela[^0-9]{0,22})(\d{1,2}[.,]\d)/i,' pol.',1],
['Bateria',/(\d{4}) ?mAh/i,' mAh',1],
['Câmera',/(\d{2,3}) ?MP/i,' MP',0],
['Capacidade',/(\d+(?:[.,]\d+)?) ?(?:L|Lt|litros)\b/i,' L',1],
['Potência',/(\d{3,4}) ?W\b/i,' W',0],
['Água e poeira',/\b(IP\d{2})\b/i,'',0]];
const preco=x=>Math.min(x.preco,...Object.values(x.outrasLojas||{}));
let ultimo='';
const ring=document.getElementById('ring');ring.after(box);
function pintar(){
const slots=ring.querySelectorAll('.prod');
const s=['a','b'].map((k,n)=>slots[n]&&!slots[n].classList.contains('vazio')?PRODUTOS[+document.getElementById(k).value]:null);
const chave=s.map(x=>x?x.anuncio:'').join('|');if(ultimo===chave)return;ultimo=chave;
const [a,b]=s,tem=a||b;if(!tem){box.innerHTML='';return}
const vaga=n=>`Escolha o ${n?'segundo':'primeiro'} produto`;
const pr=s.map(x=>x?preco(x):null);
const linhas=campos.map(([r,re,u,pri])=>{const v=s.map(x=>x?(ficha(x)||{v:{}}).v[r]||(x.anuncio.match(re)||[])[1]:null);return{r,u,pri,v}}).filter(l=>l.v[0]||l.v[1]);
const txt=(l,k)=>!s[k]?'—':l.v[k]?l.v[k]+l.u:'Não informado';
const par=a&&b&&a!==b&&a.categoria===b.categoria;
const ops=par?linhas.filter(l=>l.pri&&l.v[0]&&l.v[1]&&num(l.v[0])!==num(l.v[1])):[];
const d=par?Math.abs(pr[0]-pr[1]):0,barato=par&&pr[0]<=pr[1]?a:b;
const topo=par?`<h3>Qual levar?</h3><p>${d?`<b>${barato.nome}</b> custa ${R(d)} a menos.`:'Os dois têm o mesmo preço.'}</p><p>O que mais importa para você?</p><div class="pri"><button type="button" data-p="-1">Pagar menos</button>${ops.map((l,k)=>`<button type="button" data-p="${k}">${l.r}</button>`).join('')}</div><p class="resp" hidden></p>`
:a&&b?'<p>Para dizer qual levar, escolha dois produtos diferentes da mesma categoria.</p>':'';
const G={Celulares:['guia-celulares',['Por quanto tempo o fabricante promete atualizações','Homologação da Anatel','Se é novo ou recondicionado']],Fones:['guia-fones',['Formato e conforto no ouvido','Se tem cancelamento de ruído','Bateria nos fones e com o estojo']]};
const g=G[tem.categoria]||['guia-descontos',['Medidas e voltagem','Garantia','Se o produto vem com todos os acessórios']];
const lojas=(x,n)=>{if(!x)return `<div class="ld"><span>${vaga(n)}</span></div>`;
const sh=temSh(x),psh=x.loja==='sh'?x.preco:(x.outrasLojas||{}).sh;
const botoes=(sh?['sh','ml','am']:Object.keys(L)).map(k=>{const u=(x.links||{})[k]||(x.loja===k&&x.link),busca={ml:'https://lista.mercadolivre.com.br/',sh:'https://shopee.com.br/search?keyword=',am:'https://www.amazon.com.br/s?k='}[k],href=u||busca+encodeURIComponent(x.nome),principal=k==='sh'&&(sh||x.loja==='sh');
const texto=principal?'Ver na Shopee':sh?'Comparar '+noNa(k):(u?'Ver no ':'Buscar: ')+L[k];
return `<a class="tag ${principal?'bt-sh':k}" target="_blank" rel="${relDe(href)}" href="${rot(href)}">${texto}</a>${principal?seloSh:''}`}).join('');
return `<div class="ld"><b>${x.nome}</b><span>${sh?(psh?R(psh)+' na Shopee':'Menor preço: '+R(pr[n])):R(pr[n])+' na consulta'}</span>${botoes}</div>`};
box.innerHTML=`${topo}
<table><tr><th></th>${s.map((x,n)=>`<th>${x?x.nome:vaga(n)}</th>`).join('')}</tr><tr><th>Preço</th>${s.map((x,n)=>`<td>${x?R(pr[n]):'—'}</td>`).join('')}</tr>${linhas.map(l=>`<tr><th>${l.r}</th><td>${txt(l,0)}</td><td>${txt(l,1)}</td></tr>`).join('')}</table>
${s.map(x=>x&&ficha(x)?`<p>Fontes de ${x.nome}: ${ficha(x).fontes.map(([n,u])=>`<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(', ')}</p>`:'').join('')}<small>Dados das fontes citadas e do título de cada anúncio. Confira a ficha técnica, o frete e o vendedor antes de comprar.</small>
<h3>Onde conferir</h3><div class="lds">${s.map(lojas).join('')}</div>
<h3>Antes de decidir, confira</h3><ul>${g[1].map(x=>`<li>${x}</li>`).join('')}<li>Preço com frete e prazo de entrega</li><li>Reputação do vendedor</li></ul><a href="/${g[0]}">Ler o guia completo</a>`;
const pri=box.querySelector('.pri');if(pri)pri.onclick=e=>{const k=e.target.dataset.p;if(k===undefined)return;
box.querySelectorAll('.pri button').forEach(x=>x.setAttribute('aria-pressed',x===e.target));
const r=box.querySelector('.resp');r.hidden=false;
if(k<0){r.textContent=d?`Leve ${barato.nome}. Você economiza ${R(d)}.`:'Tanto faz no preço: decida pelos outros dados.';return}
const l=ops[k],w=num(l.v[0])>num(l.v[1])?0:1,extra=pr[w]-pr[1-w];
r.textContent=`Em ${l.r.toLowerCase()}, leve ${s[w].nome}: ${txt(l,w)} contra ${txt(l,1-w)}. `+(extra>0?`Custa ${R(extra)} a mais.`:extra<0?`E ainda custa ${R(-extra)} a menos.`:'Pelo mesmo preço.')}}
new MutationObserver(pintar).observe(ring,{subtree:true,attributes:true,attributeFilter:['class']});
['a','b'].forEach(k=>document.getElementById(k).addEventListener('change',()=>setTimeout(pintar)));
pintar();
})();

;
// Data da consulta e aviso de erro em cada card de produto
(()=>{if(!CONFIG.conferidoEm)return;
function marcar(){document.querySelectorAll('.of-c:not([data-datado])').forEach(c=>{c.dataset.datado=1;
const nome=(c.querySelector('img')||{}).alt||(c.querySelector('h3,strong,b')||{}).textContent||'';
const s=document.createElement('small');s.className='consulta';const foto=(c.querySelector('img')||{getAttribute:()=>''}).getAttribute('src');
const prod=PRODUTOS.find(p=>p.nome===nome&&p.foto===foto);
s.textContent='Preço consultado em '+((prod&&prod.consultadoEm)||CONFIG.conferidoEm)+'. ';
const a=document.createElement('a');a.textContent='Preço errado?';
a.href='mailto:'+CONFIG.email+'?subject='+encodeURIComponent('Preço errado: '+nome)+'&body='+encodeURIComponent('Página: '+location.href+'\nProduto: '+nome+'\nValor que vi na loja: ');
s.append(a);c.append(s)})}
new MutationObserver(marcar).observe(document.body,{childList:true,subtree:true});marcar()})();

;
// Mostra 4 categorias e um botão para ver as demais
(()=>{const el=document.getElementById('atalhos');if(!el||el.children.length<5)return;
const b=document.createElement('button');b.type='button';b.textContent='Ver todas';
b.onclick=()=>{const aberto=el.classList.toggle('todas');b.textContent=aberto?'Ver menos':'Ver todas';b.setAttribute('aria-expanded',aberto)};el.append(b)})();
// Marca a seção visível como conteúdo principal
(()=>{const s=[...document.querySelectorAll('body>section')].find(x=>x.offsetParent);if(s)s.setAttribute('role','main')})();

;
// Atalho de orçamento no topo: seleciona a faixa e leva até as ofertas
(()=>{const f=document.getElementById('faixas'),ref=document.getElementById('atalhos');if(!f||!ref)return;
const d=document.createElement('div');d.className='orcamento';d.innerHTML='<span>Quanto quer gastar?</span>';
[...f.children].forEach(o=>{const b=document.createElement('button');b.type='button';b.textContent=o.textContent;
b.onclick=()=>{o.click();document.getElementById('orc').scrollIntoView({behavior:'smooth'})};d.append(b)});
ref.before(d)})();
