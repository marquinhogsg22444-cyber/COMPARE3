// Só muda a exibição: não altera produtos.js nem os dados.
// 1) esconde linhas de comparação sem nenhum valor real  2) marca produtos usados/recondicionados
(()=>{
const VAZIO=/^(n[ãa]o informado|a confirmar|—|-|)$/i;
const USADO=/\b(usad[oa]|recondicionad[oa]|seminov[oa]|semi-nov[oa]|semi nov[oa]|open[ -]?box|reembalad[oa]|refurbished|vitrine)\b/i;
const usados=typeof PRODUTOS==='undefined'?[]:PRODUTOS.filter(p=>
  USADO.test([p.nome,...(p.ficha||[]).map(l=>l[1])].join(' '))).map(p=>p.nome);
function linhas(){document.querySelectorAll('table tr').forEach(tr=>{
  const valores=[...tr.cells].slice(1);
  if(valores.length<2)return;
  const vazia=valores.every(c=>VAZIO.test(c.textContent.trim()));
  if(tr.hidden!==vazia)tr.hidden=vazia})}
function marcar(){if(!usados.length)return;
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),achados=[];
  while(w.nextNode()){const n=w.currentNode,e=n.parentElement;
    if(e.closest('script,style,option,select')||e.dataset.usado)continue;
    if(usados.includes(n.textContent.trim()))achados.push(n)}
  achados.forEach(n=>{n.parentElement.dataset.usado=1;
    const s=document.createElement('span');s.className='tag usado';s.textContent='Usado/recondicionado';n.after(s)})}
let agendado=false;
const rodar=()=>{agendado=false;linhas();marcar()};
// catálogo vazio: não há comparativo para abrir
const ver=document.getElementById('ver-comp');
if(ver&&typeof PRODUTOS!=='undefined'&&!PRODUTOS.length)ver.hidden=true;
new MutationObserver(()=>{if(!agendado){agendado=true;requestAnimationFrame(rodar)}}).observe(document.body,{childList:true,subtree:true});
rodar();
})();
