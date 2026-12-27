// Busca o Dataset do Apify e devolve um JSON limpo. A URL vem de APIFY_DATASET_URL.
const pega = (o, ...chaves) => {
  for (const c of chaves) if (o?.[c] !== undefined && o[c] !== null && o[c] !== "") return o[c];
  return null;
};
const num = v => (v !== null && Number.isFinite(Number(v)) ? Number(v) : null);
const url = v => (typeof v === "string" && /^https?:\/\//i.test(v) ? v.replace(/^http:/i, "https:") : null);

function limpar(item) {
  const preco = num(pega(item, "price", "Preço", "preço", "preco"));
  const original = num(pega(item, "originalPrice", "originalPreco", "preçoOriginal", "precoOriginal"));
  const p = pega(item, "installments", "Parcelas", "parcelas");
  const qtd = num(pega(p, "quantity", "Quantidade", "quantidade"));
  const valor = num(pega(p, "amount", "Valor", "valor", "value"));
  const taxa = num(pega(p, "rate", "Taxa", "taxa"));
  let desconto = num(pega(item, "discountPercentage", "discountPercent", "discount", "descontoPorcentagem"));
  if (desconto === null && original > preco && preco > 0) desconto = Math.round((1 - preco / original) * 100);
  const fotos = pega(item, "images", "pictures", "imagens");
  const primeira = Array.isArray(fotos) ? fotos[0] : null;

  return {
    coletadoEm: pega(item, "scrapedAt"),
    id: pega(item, "itemId", "ID", "id"),
    titulo: pega(item, "title", "título", "titulo"),
    preco,
    precoOriginal: original > preco ? original : null,
    precoPix: num(pega(item, "pixPrice", "precoPix")),
    desconto: desconto > 0 ? Math.round(desconto) : null,
    parcelas: qtd && valor ? { quantidade: qtd, valor, semJuros: taxa === 0 } : null,
    link: url(pega(item, "permalink", "url", "URL", "link")),
    imagem: url(pega(item, "image", "Image", "imagem", "Imagem", "imageUrl", "thumbnail", "miniatura")
      ?? primeira?.url ?? primeira),
  };
}

const resposta = (statusCode, corpo, cache = "no-store") => ({
  statusCode,
  headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache },
  body: JSON.stringify(corpo),
});

exports.limpar = limpar;
exports.handler = async () => {
  const origem = process.env.APIFY_DATASET_URL;
  if (!origem) return resposta(500, { erro: "Variável APIFY_DATASET_URL não configurada." });
  try {
    const r = await fetch(origem, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return resposta(502, { erro: `O Apify respondeu com o código ${r.status}.` });
    const itens = await r.json();
    if (!Array.isArray(itens)) return resposta(502, { erro: "O Apify não devolveu uma lista." });
    const produtos = itens.map(limpar).filter(p => p.titulo && p.preco > 0 && p.link);
    return resposta(200, { total: produtos.length, recebidos: itens.length, produtos }, "public, max-age=300");
  } catch (e) {
    console.error(e.name); // não registra a URL assinada
    return resposta(502, { erro: "Não foi possível ler os dados do Apify." });
  }
};
