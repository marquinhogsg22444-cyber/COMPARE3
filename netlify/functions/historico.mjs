import {getStore} from "@netlify/blobs";
export default async req=>{const h=(await getStore("precos").get("historico",{type:"json"}))||{};
 return Response.json(h[new URL(req.url).searchParams.get("id")]||[])};
