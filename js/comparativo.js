// Informações extras do "Comparativo completo" (só dados do anúncio; nada inventado)
(()=>{const full=document.getElementById('full');if(!full)return;
const C=[ // nome, padrão no título, unidade, explicação
['Armazenamento',/\b(64|128|256|512) ?GB(?! (?:de )?RAM)/i,' GB','Espaço para fotos, vídeos e aplicativos.'],
['Memória RAM',/(\d+) ?GB (?:de )?RAM/i,' GB','Ajuda a manter vários aplicativos abertos sem travar.'],
['Tela',/(?:tela|amoled)\D{0,12}(\d{1,2}[.,]\d)|\b(\d[.,]\d) ?(?:"|pol)/i,' pol.','Tamanho na diagonal: maior é melhor para vídeos, menor cabe melhor na mão.'],
['Bateria',/(\d{4}) ?mAh/i,' mAh','Capacidade da bateria. A duração real também depende da tela e do uso.'],
['Câmera',/(\d{2,3}) ?MP/i,' MP','Mais megapixels não garantem foto melhor.'],
['Rede',/\b([45]G)\b/i,'','5G só funciona onde há cobertura e com plano compatível.'],
['NFC',/\b(NFC)\b/i,'','Permite pagar por aproximação.'],
['Proteção',/\b(IP[X\d]\d)\b/i,'','Resistência a água e poeira. Não cobre qualquer tipo de molhado.'],
['Cancelamento de ruído',/\b(ANC|cancelamento de ru[ií]do)\b/i,'','Reduz o barulho ao redor.'],
['Capacidade',/(\d+(?:[.,]\d+)?) ?(?:L|Lt|litros)\b/i,' L','Quanto maior, mais porções, e mais espaço na bancada.'],
['Potência',/(\d{3,5}) ?W\b/i,' W','Mais potência costuma aquecer ou processar mais rápido e gastar mais por minuto.'],
['Voltagem',/\b(127|220) ?V\b/i,' V','Precisa ser igual à da sua tomada.']];
function extra(){if(!full.firstChild||full.querySelector('.mais'))return;
const s=['a','b'].map(k=>PRODUTOS[+document.getElementById(k).value]),t=full.querySelector('table');if(!t)return;
const pr=s.map(x=>Math.min(x.preco,...Object.values(x.outrasLojas||{})));
const off=s.map((x,n)=>x.precoAntigo>pr[n]?Math.round(100-pr[n]/x.precoAntigo*100):0);
const tem=new Set([...t.querySelectorAll('td:first-child')].map(e=>e.textContent));
const linha=(r,a,b)=>t.insertAdjacentHTML('beforeend',`<tr><td>${r}</td><td>${a}</td><td>${b}</td></tr>`);
linha('Preço anterior anunciado',...s.map((x,n)=>off[n]?R(x.precoAntigo):'Não informado'));
linha('Desconto anunciado',...off.map(o=>o?o+'%':'Não informado'));
const usadas=[],dif=[];
const mod=s.map(x=>MODELOS.find(m=>m.modelo.test(x.nome))),base=CAMPOS[s[0].categoria]||[];
const todos=[...new Set([...base,...C.map(c=>c[0]),...mod.flatMap(m=>m?Object.keys(m.dados):[])])];
todos.forEach(r=>{if(tem.has(r))return;const c=C.find(c=>c[0]===r);
const v=s.map((x,n)=>{if(mod[n]&&mod[n].dados[r])return mod[n].dados[r];const m=c&&(x.anuncio||x.nome).match(c[1]);if(!m)return null;const y=m[1]||m[2];return (/^(\dG|IP|NFC|ANC)/i.test(y)?y.toUpperCase():y)+c[2]});
if(!(v[0]||v[1])&&!base.includes(r))return;if(c&&(v[0]||v[1]))usadas.push([r,c[3]]);linha(r,...v.map(y=>y||'A confirmar'));
if(v[0]&&v[1]&&v[0]!==v[1])dif.push(`${r}: ${v[0]} no primeiro e ${v[1]} no segundo.`)});
const d=Math.abs(pr[0]-pr[1]),m=pr[0]<=pr[1]?0:1;
const preco=d<0.01?'Os dois têm o mesmo preço.':`${s[m].nome} custa ${R(d)} a menos (${Math.round(d/pr[1-m]*100)}% mais barato).`;
full.firstElementChild.nextElementSibling.insertAdjacentHTML('afterend',`<div class="mais">
<div class="card"><h3>Principais diferenças</h3><ul><li>${preco}</li>${dif.map(x=>`<li>${x}</li>`).join('')}</ul></div>
${usadas.length?`<div class="card"><h3>O que isso significa</h3><dl>${usadas.map(([r,e])=>`<dt><b>${r}</b></dt><dd>${e}</dd>`).join('')}</dl></div>`:''}
<div class="card"><h3>Ainda com dúvida?</h3><p>“A confirmar” é um dado que ainda não temos. Veja a ficha técnica:</p>${s.map(x=>`<a target="_blank" rel="noopener" href="https://www.google.com/search?q=${encodeURIComponent('ficha técnica '+x.nome)}">Buscar ficha de ${x.nome}</a>`).join('')}<p>Antes de pagar, confira frete, prazo, garantia e reputação do vendedor.</p></div>${mod.map((m,n)=>m?`<p>Fontes de ${s[n].nome}: ${m.fontes.map(([f,u])=>`<a target="_blank" rel="noopener" href="${u}">${f}</a>`).join(", ")}</p>`:'').join("")}</div>`)}
new MutationObserver(extra).observe(full,{childList:true});extra()})();
