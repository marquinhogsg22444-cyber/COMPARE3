// Roda 1x por dia: guarda o preço de cada anúncio do Apify
import {getStore} from "@netlify/blobs";
import base from "./produtos.js";
export default async()=>{
 const r=await base.handler();if(r.statusCode!==200)return new Response(r.body,{status:r.statusCode});
 const loja=getStore("precos"),h=(await loja.get("historico",{type:"json"}))||{},dia=new Date().toISOString().slice(0,10);
 for(const p of JSON.parse(r.body).produtos){const id=(p.link.match(/MLB-?\d+/)||[])[0]?.replace("-","");if(!id)continue;
  h[id]=(h[id]||[]).filter(x=>x[0]!==dia).concat([[dia,p.preco]]).slice(-180)}
 await loja.setJSON("historico",h);return new Response("ok")};
export const config={schedule:"@daily"};
