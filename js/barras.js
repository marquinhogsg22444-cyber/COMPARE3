// Barras lado a lado no comparativo, montadas a partir da tabela
(()=>{const full=document.getElementById('full');if(!full)return;
const L=['Menor preço','Tela','Câmera','Bateria','Memória RAM','Armazenamento','Peso','Potência','Capacidade'];
const num=s=>{const m=s.match(/\d[\d.]*(,\d+)?/);return m?parseFloat(m[0].replace(/\.(?=\d{3})/g,'').replace(',','.')):0};
function pintar(){const t=full.querySelector('table');if(!t||full.querySelector('.barras'))return;
const nomes=[...t.querySelectorAll('th')].slice(1).map(e=>e.textContent);
const linhas=[...t.querySelectorAll('tr')].map(r=>[...r.cells].map(c=>c.textContent)).filter(c=>L.includes(c[0])&&num(c[1])&&num(c[2]));
const box=document.createElement('div');box.className='card barras';
box.innerHTML=`<p><span class="q a"></span>${nomes[0]} <span class="q b"></span>${nomes[1]}</p>`+linhas.map(([r,a,b])=>{const mx=Math.max(num(a),num(b)),menor=r==='Menor preço'||r==='Peso';
return `<h4>${r}${menor?' (menor é melhor)':''}</h4>`+[a,b].map((v,i)=>`<div class="bx"><i class="${i?'b':'a'}" style="width:${num(v)/mx*70}%"></i><span>${v}</span></div>`).join('')}).join('');
t.parentElement.before(box);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const io=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;io.disconnect();box.querySelectorAll('i').forEach(i=>i.animate([{width:0},{width:i.style.width}],{duration:700,easing:'ease-out'}))});io.observe(box)}}
new MutationObserver(()=>setTimeout(pintar)).observe(full,{childList:true});setTimeout(pintar)})();
