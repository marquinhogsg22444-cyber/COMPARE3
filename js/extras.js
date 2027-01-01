// Histórico e alerta de preço no comparativo
(()=>{const full=document.getElementById('full');if(!full)return;
const br=d=>d.split('-').reverse().join('/');
function pintar(){if(!full.firstChild||full.querySelector('.hist'))return;
const s=['a','b'].map(k=>PRODUTOS[+document.getElementById(k).value]),box=document.createElement('div');box.className='mais hist';full.append(box);
s.forEach(p=>{const c=document.createElement('div');c.className='card';const link=(p.links||{}).ml||p.link||'';
c.innerHTML=`<h3>${p.nome}</h3><p class="h">Histórico de preços: ainda estamos juntando os registros.</p><label>Avise-me quando custar até (R$) <input name="valor" type="number" min="1"></label><label>Seu e-mail <input name="email" type="email"></label><button type="button" class="bt">Criar alerta</button><small>Usamos seu e-mail só para este aviso. <a href="/privacidade">Privacidade</a></small><p role="status"></p>`;box.append(c);
const [v,e]=c.querySelectorAll('input'),st=c.querySelector('[role=status]');
c.querySelector('button').onclick=async()=>{if(!v.value||!e.value||!e.checkValidity()){st.textContent='Preencha o valor e um e-mail válido.';return}
try{const r=await fetch('https://formspree.io/f/mbgybngo',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({'form-name':'alerta-preco',produto:p.nome,valor:v.value,email:e.value})});
st.textContent=r.ok?'Alerta criado.':'Não foi possível criar o alerta. Tente de novo mais tarde.'}catch{st.textContent='Sem conexão. Tente de novo.'}};
const id=(link.match(/MLB-?\d+/)||[])[0];if(id)fetch('/.netlify/functions/historico?id='+id.replace('-','')).then(r=>r.json()).then(h=>{if(h.length<2)return;const n=h.map(x=>x[1]),mn=Math.min(...n),mx=Math.max(...n);
const pts=n.map((y,i)=>`${i*300/(n.length-1)},${mx===mn?30:55-(y-mn)/(mx-mn)*50}`).join(' ');
c.querySelector('.h').innerHTML=`<svg viewBox="0 0 300 60" style="width:100%" role="img" aria-label="Histórico de preços"><polyline points="${pts}" fill="none" stroke="#2436d9" stroke-width="2"/></svg>De ${br(h[0][0])} a ${br(h.at(-1)[0])}: menor ${R(mn)}, maior ${R(mx)}.`}).catch(()=>{})})}
new MutationObserver(pintar).observe(full,{childList:true});pintar()})();
