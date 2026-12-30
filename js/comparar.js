(()=>{
const $=id=>document.getElementById(id),R=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
let todos=[];
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
function card(p){
  const c=el("article","card"),f=el("div","foto"),i=el("img");
  i.src=p.imagem||"img/sem-foto.svg";i.alt=p.titulo;i.loading="lazy";
  i.onerror=()=>{i.onerror=null;i.src="img/sem-foto.svg"};
  f.append(i);c.append(f);
  if(p.desconto)c.append(el("span","tag off",p.desconto+"% de desconto"));
  c.append(el("h2","",p.titulo));
  if(p.precoOriginal)c.append(el("s","",R(p.precoOriginal)));
  c.append(el("div","preco",R(p.preco)));
  if(p.precoPix&&p.precoPix!==p.preco)c.append(el("p","",R(p.precoPix)+" no Pix"));
  const x=p.parcelas;
  if(x)c.append(el("p","",x.quantidade+"x de "+R(x.valor)+(x.semJuros?" sem juros":"")));
  // Shopee: usa links.sh do anúncio ou do mesmo produto no produtos.js (casado pelo link do ML)
  const q=typeof PRODUTOS==="undefined"?null:PRODUTOS.find(x=>p.link&&((x.links||{}).ml===p.link||x.link===p.link));
  const links={...((q||{}).links||{}),...(p.links||{})},sh=typeof links.sh==="string"?links.sh.trim():"";
  const botao=(cls,txt,href)=>{const a=el("a",cls,txt);a.href=href;a.target="_blank";a.rel=href.includes("shopee.com.br/search")?"noopener nofollow":"noopener nofollow sponsored";c.append(a);return a};
  if(!sh){botao("bt","Ver no Mercado Livre",p.link);return c}
  const deSh=x=>x?(x.loja==="sh"?x.preco:(x.outrasLojas||{}).sh):0,psh=deSh(p)||deSh(q);
  // o preço da Shopee entra antes; o do anúncio passa a ser identificado como Mercado Livre
  const antigo=c.querySelector(".preco");
  if(p.loja!=="sh"){
    c.querySelectorAll(":scope>s,:scope>p,:scope>.tag.off").forEach(e=>e.remove());
    antigo.className="";antigo.textContent="No Mercado Livre: "+R(p.preco);
  }else antigo.remove();
  if(psh)c.querySelector("h2").after(el("div","preco",R(psh)+" na Shopee"));
  const b=botao("bt bt-sh","Ver na Shopee",sh);b.style.background="#D73211";b.style.color="#fff";
  c.append(el("span","selo-parceira","Loja parceira"));
  const ml=links.ml||(p.loja!=="sh"&&p.link);
  if(ml)botao("bt out","Comparar no Mercado Livre",ml);
  if(links.am)botao("bt out","Comparar na Amazon",links.am);
  return c;
}
function mostrar(){
  const q=$("cp-q").value.trim().toLowerCase(),o=$("cp-o").value;
  const l=todos.filter(p=>p.titulo.toLowerCase().includes(q)).sort((a,b)=>o==="maior"?b.preco-a.preco:o==="desconto"?(b.desconto||0)-(a.desconto||0):a.preco-b.preco);
  $("cp-l").replaceChildren(...l.map(card));
  $("cp-st").textContent=l.length?l.length+" anúncios":"Nenhum anúncio encontrado.";
}
$("cp-q").oninput=$("cp-o").onchange=mostrar;
const ler=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{if(!Array.isArray(d.produtos))throw new Error("formato");return d});
ler("/.netlify/functions/produtos").catch(()=>ler("ofertas-ml.json")).then(d=>{
  todos=d.produtos;mostrar();
  const q=todos.map(p=>p.coletadoEm).filter(Boolean).sort()[0];
  if(q)$("cp-data").textContent="Preços coletados em "+new Date(q).toLocaleDateString("pt-BR",{timeZone:"America/Sao_Paulo"})+".";
}).catch(()=>{$("cp-st").textContent="Não foi possível carregar os produtos agora. Tente novamente em alguns minutos."});
})();