(()=>{const $=i=>document.getElementById(i),R=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const M=MODELOS.filter(m=>m.nome&&CAMPOS.Celulares);
const oferta=m=>PRODUTOS.filter(p=>m.modelo.test(p.nome)&&!/kit/i.test(p.nome)).sort((a,b)=>a.preco-b.preco)[0];
const n=(m,k)=>/^Sem/.test(m.dados[k])?1:parseFloat((m.dados[k]||'').replace(/^IP/,'').replace(',','.'))||0;
const Q=M.some(oferta)?M.filter(oferta):M;
[['tem',M],['quer',Q]].forEach(([id,l])=>{$(id).innerHTML=l.map(m=>`<option>${m.nome}</option>`).join('')});
$('tem').value='iPhone 11';$('quer').value='iPhone 15';if($('quer').selectedIndex<0)$('quer').selectedIndex=0;
function trocar(){const a=M[$('tem').selectedIndex],b=Q[$('quer').selectedIndex],o=oferta(b);
if(a===b){$('resp').innerHTML='<h3>É o mesmo modelo.</h3>';return}
const ganha=[],perde=[],ver=(k,melhor,pior,menor)=>{const x=n(a,k),y=n(b,k);if(!x||!y||x===y||(k==='Peso'&&Math.abs(x-y)<10))return;((menor?y<x:y>x)?ganha:perde).push(`${(menor?y<x:y>x)?melhor:pior}: de ${a.dados[k]} para ${b.dados[k]}`)};
ver('Memória RAM','Mais memória','Menos memória');ver('Bateria','Bateria maior','Bateria menor');ver('Proteção','Mais resistente à água','Menos resistente à água');ver('Tela','Tela maior','Tela menor');ver('Peso','Mais leve','Mais pesado',true);
const d=(m,k)=>m.dados[k]||'';
if(/LCD/.test(d(a,'Tela'))&&/OLED/.test(d(b,'Tela')))ganha.push('Tela com tecnologia superior: de LCD para OLED');
if(/OLED/.test(d(a,'Tela'))&&/LCD/.test(d(b,'Tela')))perde.push('Tela mais simples: de OLED para LCD');
const chip=m=>+(d(m,'Processador').match(/^A(\d+)/)||[])[1]||0;
if(chip(a)&&chip(b)&&chip(a)!==chip(b))(chip(b)>chip(a)?ganha:perde).push(`Chip ${chip(b)>chip(a)?'mais novo':'mais antigo'}: de ${d(a,'Processador')} para ${d(b,'Processador')}`);
const cam=m=>parseInt(d(m,'Câmera'))||0;
if(cam(a)&&cam(b)&&cam(a)!==cam(b))(cam(b)>cam(a)?ganha:perde).push(`Câmera principal com ${cam(b)>cam(a)?'mais':'menos'} resolução: de ${cam(a)} MP para ${cam(b)} MP (não garante foto melhor)`);
const ios=m=>/iphone/i.test(m.nome),lista=(t,l)=>l.length?`<h4>${t}</h4><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul>`:'';
$('resp').innerHTML=`<h3>${ganha.length>1&&ganha.length>perde.length?'Há ganhos que podem justificar a troca.':'Pelos dados que temos, muda pouco. Eu não trocaria só por isso.'}</h3>${lista('O que melhora',ganha)}${lista('O que piora',perde)}<p>Processador: de ${a.dados['Processador']||'não informado'} para ${b.dados['Processador']||'não informado'}.</p>${ios(a)!==ios(b)?'<p><b>Atenção:</b> você mudaria de sistema (iOS e Android). Alguns aplicativos e compras não passam junto.</p>':''}${o?`<p>A partir de <b>${R(o.preco)}</b>. ${lojasDe(o,'Ver oferta no Mercado Livre')}</p>`:''}`}
// Shopee primeiro quando há links.sh; sem ele, fica como antes
function lojasDe(o,padrao){const l=o.links||{},sh=typeof l.sh==='string'?l.sh.trim():'';
const a=(u,t,c='')=>u?`<a class="${c}" href="${String(u).replace(/"/g,'&quot;')}" rel="${String(u).includes('shopee.com.br/search')?'noopener nofollow':'sponsored noopener'}" target="_blank">${t}</a>`:'';
if(!sh)return a(l.ml||o.link,padrao);
const psh=o.loja==='sh'?o.preco:(o.outrasLojas||{}).sh;
return `${a(sh,'Ver na Shopee','bt bt-sh')} <span class="selo-parceira">Loja parceira</span>${psh?` ${R(psh)} na Shopee.`:''} ${a(l.ml||(o.loja==='ml'&&o.link),'Comparar no Mercado Livre')} ${a(l.am||(o.loja==='am'&&o.link),'Comparar na Amazon')}`}
function sugerir(){const max=+$('max').value,k=$('pri').value;
const l=M.map(m=>({m,o:oferta(m)})).filter(x=>x.o&&x.o.preco<=max&&(k==='preco'||n(x.m,k))).sort((x,y)=>(k==='preco'?0:k==='Peso'?n(x.m,k)-n(y.m,k):n(y.m,k)-n(x.m,k))||x.o.preco-y.o.preco).slice(0,2);
$('sug2').innerHTML=l.length?l.map((x,i)=>`<p><b>${i?'Segunda opção':'Eu levaria'}: ${x.m.nome}</b>, ${R(x.o.preco)}${k==='preco'?'':` (${k.toLowerCase()}: ${x.m.dados[k]})`}. ${lojasDe(x.o,'Ver oferta')}</p>`).join(''):'<p>Nenhum celular com ficha cabe nesse valor. Aumente o limite.</p>'}
$('tem').onchange=$('quer').onchange=trocar;$('max').oninput=$('pri').onchange=sugerir;trocar();sugerir()})();
