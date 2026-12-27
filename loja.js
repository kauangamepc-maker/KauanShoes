/* Kauan Shoes: funcionamento da loja. Para trocar produtos, edite produtos.js */
{
const $ = s => document.querySelector(s);
const CATS = ["Todos", "Padrão", "Premium", "Infantil", "Chinelos", "Meias"];
const FAIXAS = [["", "Todos"], ["0-100", "Até R$ 100"], ["100-200", "R$ 100 a 200"], ["200-300", "R$ 200 a 300"], ["300-", "Acima de R$ 300"]];
const SEM_FOTO = "fotos/sem-foto.jpg";

/* ---------- utilidades ---------- */
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const limpo = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const rs = c => "R$ " + (c / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+,)/g, ".");   // valores sempre em centavos
const ler = (o, k, v) => { try { return JSON.parse(o().getItem(k)) ?? v; } catch { return v; } };
const gravar = (o, k, v) => { try { o().setItem(k, JSON.stringify(v)); } catch { /* navegador sem armazenamento */ } };
const LS = () => localStorage, SS = () => sessionStorage;
const plural = (n, a, b) => n + " " + (n === 1 ? a : b);

/* ---------- produtos ---------- */
const ids = new Set();
const LISTA = PRODUTOS.map((p, i) => {
  let id = limpo(p.nome).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "produto";
  if (ids.has(id)) id += "-" + (i + 1);
  ids.add(id);
  return { ...p, id, cheio: Math.round(p.preco * 100), meia: p.categoria === "Meias",
    cores: p.cores.map(c => ({ ...c, variante: c.variante || "", numeros: c.numeros.map(String) })) };
});
const MEIAS = LISTA.filter(p => p.meia);
const achar = id => LISTA.find(p => p.id === id);
// "39 a 43" ou "39/40" viram todos os números da faixa
const abrir = t => { const n = (t.match(/\d+/g) || []).map(Number); if (n.length < 2) return n;
  return Array.from({ length: n[1] - n[0] + 1 }, (_, i) => n[0] + i); };
const serve = (cor, n) => cor.numeros.some(t => abrir(t).includes(n));
const ordemNum = (a, b) => (parseInt(a) || 0) - (parseInt(b) || 0);
const faixaNum = p => { const n = p.cores.flatMap(c => c.numeros.flatMap(abrir)); if (!n.length) return "Tamanho único";
  const a = Math.min(...n), b = Math.max(...n); return a === b ? "Número " + a : `Do ${a} ao ${b}`; };

/* ---------- pagamento ---------- */
const pag = id => PAGAMENTOS.find(g => g.id === id) || PAGAMENTOS[0];
const desc = (p, g) => g.id === "pix" ? Math.max(g.desconto, p.descontoPix || 0) : g.desconto;
const valor = (p, g) => Math.floor(p.cheio * (100 - desc(p, g)) / 100 + 1e-6);
const parcela = (t, g) => g.parcelas > 1 ? `${g.parcelas}x de ${rs(Math.round(t / g.parcelas))}` : "à vista";
let pgto = pag(ler(LS, "kauan-shoes-pagamento", "pix"));
const trocaPgto = id => { pgto = pag(id); gravar(LS, "kauan-shoes-pagamento", pgto.id); };
// itens: [{p, cor, num, q}]
const contas = (it, g) => { const cheio = it.reduce((s, i) => s + i.p.cheio * i.q, 0), total = it.reduce((s, i) => s + valor(i.p, g) * i.q, 0);
  const metade = Math.ceil(total / 2); return { cheio, total, metade, resto: total - metade }; };
const tabela = it => `<div class="pgs">${PAGAMENTOS.map(g => { const c = contas(it, g), d = [...new Set(it.map(i => desc(i.p, g)))];
  const txt = d.length > 1 ? `${rs(c.cheio - c.total)} de desconto` : d[0] ? `${d[0]}% de desconto` : "sem desconto";
  return `<button type="button" data-a="pgto" data-k="pg-${g.id}" data-v="${g.id}" aria-pressed="${g === pgto}"><span>${esc(g.nome)}<small>${txt}</small></span><span>${rs(c.total)}<small>${parcela(c.total, g)}</small></span></button>`; }).join("")}</div>`;

/* ---------- carrinho ---------- */
let saiu = false;
let cesta = ler(LS, "kauan-shoes-carrinho", []);
if (!Array.isArray(cesta)) cesta = [];
const resolver = i => { const p = achar(i?.id), cor = p?.cores.find(c => c.nome === i.cor && c.variante === i.variante);
  return cor?.numeros.includes(i.num) ? { p, cor, num: i.num, q: i.q } : null; };
const itens = () => cesta.map(resolver);
{ const n = cesta.length; cesta = cesta.filter(resolver).map(i => ({ ...i, q: qtdOk(i.q) })); saiu = cesta.length < n; }
function qtdOk(v) { return Math.min(99, Math.max(1, Math.floor(Number(v)) || 1)); }
function salvar() { gravar(LS, "kauan-shoes-carrinho", cesta); sacolas(); }
function por(p, cor, num) {
  const j = cesta.find(i => i.id === p.id && i.cor === cor.nome && i.variante === cor.variante && i.num === num);
  if (j) j.q = qtdOk(j.q + 1); else cesta.push({ id: p.id, cor: cor.nome, variante: cor.variante, num, q: 1 });
  salvar();
}
const svg = d => `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
const LUPA = svg('<circle cx="12" cy="12" r="8"/><path d="M18 18l7 7"/>'), CORACAO = svg('<path d="M14 24S3 17.500 3 10a5.700 5.700 0 0 1 11-2.200A5.700 5.700 0 0 1 25 10c0 7.500-11 14-11 14z"/>'), AJUSTE = svg('<path d="M3 8h13M22 8h3M3 20h3M12 20h13"/><circle cx="19" cy="8" r="3"/><circle cx="9" cy="20" r="3"/>');
const ICONE = '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M2 4h4l3 14h13l3-10H7"/><circle cx="11" cy="23" r="1.6"/><circle cx="20" cy="23" r="1.6"/></svg>';
function sacolas() {
  const n = cesta.reduce((s, i) => s + i.q, 0);
  document.querySelectorAll(".sacola").forEach(e => { e.innerHTML = ICONE + (n ? `<b>${n}</b>` : ""); e.setAttribute("aria-label", "Carrinho, " + plural(n, "item", "itens")); });
}

/* ---------- favoritos e vistos ---------- */
const lista = k => { const v = ler(LS, k, []); return Array.isArray(v) ? v.filter(achar) : []; };
let favs = lista("kauan-shoes-favoritos"), vistos = lista("kauan-shoes-vistos");
const botFav = p => `<button type="button" class="fav" data-a="fav" data-k="fav-${p.id}" data-v="${p.id}" aria-pressed="${favs.includes(p.id)}" aria-label="Favoritar ${esc(p.nome)}">${CORACAO}</button>`;
function coracoes() {
  document.querySelectorAll(".coracao").forEach(e => { e.innerHTML = CORACAO + (favs.length ? `<b>${favs.length}</b>` : ""); e.setAttribute("aria-label", "Favoritos, " + plural(favs.length, "modelo", "modelos")); });
  document.querySelectorAll(".fav").forEach(e => e.setAttribute("aria-pressed", favs.includes(e.dataset.v)));
}

/* ---------- mensagem do WhatsApp ---------- */
const linkFoto = f => { try { return new URL(f, LOJA.endereco || location.href.split("#")[0]).href; } catch { return f; } };
function mensagem(it, g) {
  const c = contas(it, g);
  return [`Olá! Quero encomendar na ${LOJA.nome}:`, "",
    ...it.flatMap((i, n) => { const v = valor(i.p, g); return [
      `${n + 1}) *${i.p.nome}*`, `Cor: ${i.cor.nome}`, `Foto: ${linkFoto(i.cor.foto)}`,
      ...(i.cor.variante ? [`Variante: ${i.cor.variante}`] : []),
      `Número: ${i.num}`, `Quantidade: ${i.q}`,
      `Preço: ${i.q > 1 ? `${i.q} x ${rs(v)} = ` : ""}${rs(v * i.q)}`, ""]; }),
    `*Total: ${rs(c.total)}*`,
    `Forma de pagamento: ${g.nome}${g.parcelas > 1 ? ` (${parcela(c.total, g)})` : ""}`,
    `Metade inicial: ${rs(c.metade)}`, `Metade na entrega: ${rs(c.resto)}`].join("\n");
}
const zap = t => `https://wa.me/${LOJA.whatsapp}${t ? "?text=" + encodeURIComponent(t) : ""}`;

/* ---------- vitrine ---------- */
const f = { cat: "Todos", busca: "", num: "", preco: "", ordem: "", fav: false, y: 0, ...ler(SS, "kauan-shoes-lista", {}) };
if (!CATS.includes(f.cat)) f.cat = "Todos";
const ORDENS = [["", "Destaques"], ["menor", "Menor preço"], ["maior", "Maior preço"], ["nome", "Nome (A a Z)"]];
const guardaLista = () => gravar(SS, "kauan-shoes-lista", f);
const pix = p => valor(p, PAGAMENTOS[0]);
const cinco = PAGAMENTOS[PAGAMENTOS.length - 1];
const todosNums = [...new Set(LISTA.flatMap(p => p.cores.flatMap(c => c.numeros.flatMap(abrir))))].sort((a, b) => a - b);
const nbsp = t => t.replace(" ", "&nbsp;");
const selo = p => desc(p, PAGAMENTOS[0]) > PAGAMENTOS[0].desconto ? `<span class="selo">${desc(p, PAGAMENTOS[0])}% off no Pix</span>` : "";

function cartao(p, i = 9, n = 0) {
  const k = Math.max(0, n ? p.cores.findIndex(c => serve(c, n)) : 0), cor = p.cores[k], q = new Set(p.cores.map(c => c.nome)).size;
  return `<article class="card" data-p="${p.id}">
    <a class="foto" href="#p-${p.id}" data-a="abrir" data-v="${p.id}" tabindex="-1" aria-hidden="true"><img src="${esc(cor.foto)}" alt="" width="500" height="500" ${i > 1 ? 'loading="lazy"' : ""} decoding="async"></a>${selo(p)}${botFav(p)}
    <div class="cores" role="group" aria-label="Cores">${p.cores.slice(0, 4).map((c, x) => `<button type="button" data-a="espia" data-v="${x}" aria-pressed="${x === k}" aria-label="Ver em ${esc([c.nome, c.variante].filter(Boolean).join(", "))}"><img src="${esc(c.foto)}" alt="" width="40" height="40" loading="lazy"></button>`).join("")}${p.cores.length > 4 ? `<span>+${p.cores.length - 4}</span>` : ""}</div>
    <a class="info" href="#p-${p.id}" data-a="abrir" data-v="${p.id}"><h3>${esc(p.nome)}</h3>
      <p>${plural(q, "cor", "cores")}: ${esc([...new Set(p.cores.map(c => c.nome))].join(", "))}</p><p>${faixaNum(p)}, varia por cor</p>
      <p class="de"><s>${rs(p.cheio)}</s></p><p class="pix">${nbsp(rs(pix(p)))} <small>no Pix</small></p><p>ou ${parcela(valor(p, cinco), cinco)}</p></a></article>`;
}
function resultado() {
  const n = Number(f.num), termos = limpo(f.busca).split(/\s+/).filter(Boolean), [de, ate] = f.preco.split("-").map(x => Number(x) * 100);
  const r = LISTA.filter(p => (f.cat === "Todos" || p.categoria === f.cat) && (!f.fav || favs.includes(p.id))
    && termos.every(t => limpo(p.nome).includes(t))
    && (!n || p.cores.some(c => serve(c, n)))
    && (!f.preco || (pix(p) >= de && (!ate || pix(p) < ate))));
  const meiasNoFim = (a, b) => f.cat === "Todos" ? a.meia - b.meia : 0;
  if (f.ordem === "menor") r.sort((a, b) => meiasNoFim(a, b) || pix(a) - pix(b));
  if (f.ordem === "maior") r.sort((a, b) => pix(b) - pix(a));
  if (f.ordem === "nome") r.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  return r;
}
function vitrine() {
  const cats = CATS.map(c => `<button type="button" data-a="cat" data-v="${c}" aria-pressed="${c === f.cat}">${c}</button>`).join("");
  document.querySelectorAll(".chips,.abas").forEach(e => e.innerHTML = cats);
  for (const id of ["#busca", "#busca2"]) if ($(id).value !== f.busca) $(id).value = f.busca;
  const r = resultado(), qtos = [f.num, f.preco, f.ordem].filter(Boolean).length;
  $("#conta").textContent = plural(r.length, "modelo", "modelos");
  $("#abre-filtros").innerHTML = `${AJUSTE}Filtrar e ordenar${qtos ? `<b>${qtos}</b>` : ""}`;
  const at = [f.fav && ["fav", "Favoritos"], f.num && ["num", "Número " + f.num], f.preco && ["preco", FAIXAS.find(x => x[0] === f.preco)?.[1]], f.ordem && ["ordem", ORDENS.find(x => x[0] === f.ordem)?.[1]], f.busca && ["busca", `“${f.busca}”`]].filter(Boolean);
  $("#ativos").innerHTML = at.map(([k, t]) => `<button type="button" data-a="tira" data-v="${k}" aria-label="Tirar filtro ${esc(t)}">${esc(t)} <span aria-hidden="true">×</span></button>`).join("") + (at.length > 1 ? `<button type="button" class="link" data-a="limpar">Limpar</button>` : "");
  const semFav = f.fav && !favs.length;
  $("#grade").innerHTML = r.map((p, i) => cartao(p, i, Number(f.num))).join("") || `<div class="vazio"><b>${semFav ? "Você ainda não favoritou nenhum modelo." : "Nenhum modelo com esses filtros."}</b>${semFav ? "Toque no coração de um produto para guardar aqui." : "Tente outro número ou outra categoria."}<button type="button" class="btn" data-a="limpar">Ver todos os modelos</button></div>`;
  $("#numeros").innerHTML = todosNums.map(n => `<button type="button" data-a="meu-num" data-v="${n}" aria-pressed="${String(n) === f.num}">${n}</button>`).join("");
}
const topoDe = s => $(s).getBoundingClientRect().top + scrollY - 70;
function filtrar(muda, sobe) { Object.assign(f, muda); vitrine(); guardaLista(); if (sobe) scrollTo(0, topoDe("#colecao")); }
function mostraVistos() { const v = vistos.map(achar); $("#sec-vistos").hidden = v.length < 2; $("#vistos").innerHTML = v.map(p => cartao(p)).join(""); }

/* banners, blocos e destaques (montados uma vez) */
const LIMPO = { cat: "Todos", busca: "", num: "", preco: "", fav: false };
function inicio() {
  $("#trilho").innerHTML = BANNERS.map((b, i) => { const p = LISTA.find(x => x.nome === b.produto), h = i ? "h2" : "h1", claro = b.tom === "claro";
    return `<div class="lamina ${claro ? "claro" : ""}" role="group" aria-label="${i + 1} de ${BANNERS.length}"><div class="miolo"><${h}>${esc(b.titulo)}</${h}><p>${esc(b.texto)}</p>
      <img src="${esc(b.foto)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="1200" height="800">
      <div class="chamada"><button type="button" class="btn ${claro ? "" : "claro"}" data-a="${p ? "abrir" : "colecao"}" data-v="${p?.id || ""}">${esc(b.botao)}</button>${p ? `<span><s>${rs(p.cheio)}</s><b>${rs(pix(p))}</b> no Pix</span>` : ""}</div></div></div>`; }).join("");
  $("#passos").innerHTML = BANNERS.length < 2 ? "" : BANNERS.map((b, i) => `<button type="button" data-a="passo" data-v="${i}" aria-label="Banner ${i + 1}: ${esc(b.titulo)}"><i></i></button>`).join("") + `<button type="button" class="pausa" data-a="pausa"></button>`;
  $("#blocos").innerHTML = CATS.slice(1).sort((a, b) => (b === "Premium") - (a === "Premium")).map(c => { const l = LISTA.filter(p => p.categoria === c);
    return l.length ? `<button type="button" data-a="bloco" data-v="${c}"><img src="${esc(FOTOS_CATEGORIAS[c] || l[0].cores[0].foto)}" alt="" loading="lazy" width="600" height="400"><b>${c}</b><span>a partir de ${nbsp(rs(Math.min(...l.map(pix))))}</span></button>` : ""; }).join("");
  const d = LISTA.filter(p => p.destaque); $("#sec-destaque").hidden = !d.length; $("#destaques").innerHTML = d.map(p => cartao(p)).join("");
  document.querySelectorAll("[data-a=ir-busca]").forEach(e => e.innerHTML = LUPA);
}
let passo = 0, toca = BANNERS.length > 1 && !matchMedia("(prefers-reduced-motion:reduce)").matches, relogio = 0;
const vaiPasso = i => $("#trilho").scrollTo({ left: i * $("#trilho").clientWidth, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
function passos() {
  clearTimeout(relogio);
  document.querySelectorAll("#passos [data-a=passo]").forEach((b, i) => { b.classList.toggle("on", i === passo); b.setAttribute("aria-current", i === passo); });
  const p = $(".pausa"); if (p) { p.innerHTML = toca ? svg('<path d="M10 7v14M18 7v14"/>') : svg('<path d="M10 7l11 7-11 7z"/>'); p.setAttribute("aria-label", toca ? "Pausar banners" : "Passar banners sozinhos"); }
  $("#passos").classList.toggle("toca", toca);
  $("#passos").classList.toggle("escuro", BANNERS[passo]?.tom === "claro");
  if (toca) relogio = setTimeout(() => { if (atual === "lista" && !document.hidden && scrollY < 400) vaiPasso((passo + 1) % BANNERS.length); else passos(); }, 6000);
}

/* ---------- gaveta: filtros e guia de tamanho ---------- */
let gav = "", cm = 26;
const opcoes = (l, k) => `<div class="ops">${l.map(([v, t]) => `<button type="button" data-a="op" data-k="${k}-${v}" data-v="${k}:${v}" aria-pressed="${f[k] === v}">${t}</button>`).join("")}</div>`;
const numCm = () => Math.round(cm * 1.5);   // 1 ponto de calçado = 2/3 de centímetro
function gaveta() {
  const foco = document.activeElement?.dataset?.k;
  const cab = t => `<div class="gcab"><h2 id="gav-t">${t}</h2><button type="button" data-a="fecha-gaveta" aria-label="Fechar">${svg('<path d="M6 6l16 16M22 6L6 22"/>')}</button></div>`;
  if (gav === "filtros") { const y = $(".gcorpo")?.scrollTop || 0;
    $("#gaveta").innerHTML = `${cab("Filtrar e ordenar")}<div class="gcorpo"><h3>Número</h3><div class="numeros">${todosNums.map(n => `<button type="button" data-a="op" data-k="num-${n}" data-v="num:${n}" aria-pressed="${f.num === String(n)}">${n}</button>`).join("")}</div>
    <h3>Preço no Pix</h3>${opcoes(FAIXAS, "preco")}<h3>Ordenar por</h3>${opcoes(ORDENS, "ordem")}</div>
    <div class="gpe"><button type="button" class="btn claro" data-a="zera-ops" data-k="zera">Limpar</button><button type="button" class="btn" data-a="fecha-gaveta">Ver ${plural(resultado().length, "modelo", "modelos")}</button></div>`;
    $(".gcorpo").scrollTop = y; }
  else if (!$("#cm")) $("#gaveta").innerHTML = `${cab("Descubra seu número")}<div class="gcorpo"><p>Pise numa folha, risque o calcanhar e a ponta do dedo maior e meça a distância.</p>
    <p class="cm"><b id="cm-v"></b> do calcanhar ao dedo</p><input type="range" id="cm" min="16" max="29.5" step="0.5" value="${cm}" aria-label="Comprimento do pé em centímetros"><p class="achou">Seu número é por volta do <b id="cm-n"></b></p>
    <p class="sub">É uma medida aproximada e pode mudar de um modelo para outro. Na dúvida, <a href="${zap("Olá! Quero ajuda para escolher meu número.")}" target="_blank" rel="noopener">pergunte no WhatsApp</a>.</p></div><div class="gpe um"><button type="button" class="btn" data-a="usa-cm" id="usa-cm"></button></div>`;
  if (gav === "guia") { $("#cm-v").textContent = String(cm).replace(".", ",") + " cm"; $("#cm-n").textContent = numCm(); $("#usa-cm").textContent = "Usar o número " + numCm(); }
  if (foco) document.querySelector(`#gaveta [data-k="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true });
}
function gavetaTela(qual) {
  const g = $("#gaveta"); if (gav === qual) return; gav = qual;
  document.body.style.overflow = qual ? "hidden" : "";
  if (qual) { g.innerHTML = ""; gaveta(); if (!g.open) g.showModal(); } else if (g.open) g.close();
}

/* ---------- página do produto ---------- */
let P = null, sel = {};
function abrirProduto(p) {
  P = p;
  vistos = [p.id, ...vistos.filter(x => x !== p.id)].slice(0, 8); gravar(LS, "kauan-shoes-vistos", vistos);
  sel = { cor: p.cores.length === 1 ? p.cores[0] : null, num: null, recado: "", erro: "", meia: false, mp: MEIAS[0], mc: null, mn: null, merro: "", foi: false };
  // quem já filtrou por um número entra com ele escolhido
  if (f.num && p.cores.some(c => c.numeros.includes(f.num)) && (!sel.cor || sel.cor.numeros.includes(f.num))) sel.num = f.num;
  $("#produto").innerHTML = `<div class="cab"><div class="miolo linha"><button type="button" class="voltar" data-a="voltar">← Voltar</button><nav>${botFav(p)}<a class="sacola ico" href="#carrinho" data-a="carrinho"></a></nav></div></div>
    <main class="miolo pag"><div class="fotao"></div><div id="pg"></div></main>
    <section class="faixa tambem"><h2 class="miolo">Você também pode gostar</h2><div class="esteira pequena">${LISTA.filter(x => x !== p).sort((a, b) => (b.categoria === p.categoria) - (a.categoria === p.categoria) || a.meia - b.meia).slice(0, 5).map(x => cartao(x)).join("")}</div></section><div class="compra"></div>`;
  sacolas(); produto();
}
const escolhidos = () => [...(sel.cor && sel.num ? [{ p: P, cor: sel.cor, num: sel.num, q: 1 }] : []), ...(sel.meia && sel.mc && sel.mn ? [{ p: sel.mp, cor: sel.mc, num: sel.mn, q: 1 }] : [])];
const mini = (c, i, a, num, on) => { const tem = num && c.numeros.includes(num);
  return `<button type="button" data-a="${a}" data-k="${a}${i}" data-v="${i}" aria-pressed="${on}" class="${num ? (tem ? "tem" : "falta") : ""}"><img src="${esc(c.foto)}" alt="" width="90" height="90"><b>${esc(c.nome)}</b>${num ? `<i>${tem ? "✓ tem " : "sem "}${esc(num)}</i>` : ""}</button>`; };
const numeros = (l, a, on) => `<div class="nums">${l.map(n => `<button type="button" data-a="${a}" data-k="${a}${esc(n)}" data-v="${esc(n)}" aria-pressed="${n === on}">${esc(n)}</button>`).join("")}</div>`;

function produto() {
  const foco = document.activeElement?.dataset?.k, foto = sel.cor || (sel.num && P.cores.find(c => c.numeros.includes(sel.num))) || P.cores[0];
  if ($(".fotao").dataset.f !== foto.foto) {
    const fs = [foto.foto, ...(foto.maisFotos || [])]; $(".fotao").dataset.f = foto.foto;
    $(".fotao").innerHTML = `<div class="tira">${fs.map((x, i) => `<button type="button" data-a="zoom" data-v="${i}" aria-label="Ampliar foto ${i + 1}"><img src="${esc(x)}" alt="${esc(P.nome + ", " + foto.nome)}" width="1000" height="1000"></button>`).join("")}</div>${selo(P)}<span class="amp">${fs.length > 1 ? `<i>1</i> de ${fs.length}` : "Ampliar"}</span>`;
    const t = $(".tira"); t.addEventListener("scroll", () => { const n = $(".amp i"); if (n) n.textContent = Math.round(t.scrollLeft / t.clientWidth) + 1; }, { passive: true });
  }
  const g0 = PAGAMENTOS[0];
  const grupos = [...new Set(P.cores.map(c => c.variante))];
  const nums = (sel.cor ? sel.cor.numeros : [...new Set(P.cores.flatMap(c => c.numeros))]).slice().sort(ordemNum);
  $("#pg").innerHTML = `<h1 tabindex="-1">${esc(P.nome)}</h1>
    <p class="sub"><s>${rs(P.cheio)}</s></p>
    <p class="precao"><b>${rs(valor(P, g0))}</b><span>no Pix, com ${desc(P, g0)}% off</span></p>
    <p class="sub">ou ${parcela(valor(P, cinco), cinco)} no cartão. Frete incluso.</p>
    ${P.descricao ? `<p style="margin-top:12px">${esc(P.descricao)}</p>` : ""}
    <section class="bloco" id="b-cor"><h2>Cor <span>${sel.cor ? esc([sel.cor.nome, sel.cor.variante].filter(Boolean).join(", ")) : "escolha uma"}</span></h2>
      ${grupos.map(v => `${v ? `<h3>${esc(v)}</h3>` : ""}<div class="minis">${P.cores.map((c, i) => c.variante === v ? mini(c, i, "cor", sel.num, c === sel.cor) : "").join("")}</div>`).join("")}</section>
    <section class="bloco" id="b-num"><h2>Número <span>${sel.num ? esc(sel.num) : "escolha um"}</span>${P.meia ? "" : `<button type="button" class="link" data-a="guia" data-k="guia">Guia de tamanho</button>`}</h2>
      ${numeros(nums, "num", sel.num)}
      <p class="sub recado">${sel.cor ? `Números disponíveis em ${esc([sel.cor.nome, sel.cor.variante].filter(Boolean).join(", "))}.` : "Os números variam por cor."}</p></section>
    <p class="erro recado" id="recado" role="alert">${esc(sel.erro || sel.recado)}</p>
    ${!P.meia && MEIAS.length ? `<section class="bloco" id="b-meia"><h2>Leve uma meia junto <span>opcional</span></h2>
      <button type="button" class="meia-liga" data-a="meia" data-k="meia" aria-expanded="${sel.meia}"><img src="${esc(MEIAS[0].cores[0].foto)}" alt="" width="64" height="64"><span><b>${sel.meia ? "Meia no pedido" : "Adicionar meia"}</b><small>${MEIAS.length > 1 ? "a partir de " : ""}${rs(Math.min(...MEIAS.map(pix)))} no Pix</small></span><em>${sel.meia ? "Tirar" : "Escolher"}</em></button>
      ${sel.meia ? `<div class="meia-op">${MEIAS.map((m, k) => `<h3>${esc(m.nome)}, ${rs(pix(m))} no Pix</h3><div class="minis">${m.cores.map((c, i) => mini(c, k + "-" + i, "mcor", "", c === sel.mc)).join("")}</div>`).join("")}
        ${sel.mc ? `<h3>Tamanho da meia</h3>${numeros(sel.mc.numeros, "mnum", sel.mn)}` : ""}<p class="erro recado" role="alert">${esc(sel.merro)}</p></div>` : ""}</section>` : ""}
    <section class="bloco"><h2>Pagamento <span>escolha para ver o valor</span></h2>${tabela([{ p: P, q: 1 }])}
      <p class="sub recado">Metade para encomendar e metade na entrega. Prazo de cerca de 5 dias.</p></section>
    <section class="bloco">${P.meia ? `<p><b>Meia vai junto com um calçado.</b> Adicione ao carrinho e escolha seu tênis ou chinelo.</p>` : `<a class="btn claro" data-a="so-este" data-k="so" href="${zap()}" target="_blank" rel="noopener">Encomendar só este no WhatsApp</a>`}</section>
    <section class="bloco duvidas"><details><summary>Entrega</summary><p>Encomenda com prazo de cerca de 5 dias. O frete já está incluso no preço.</p></details><details><summary>Trocas</summary><p>Apenas por defeito, ou por modelo igual se houver em estoque.</p></details></section>`;
  const total = contas([{ p: P, q: 1 }, ...(sel.meia && sel.mc ? [{ p: sel.mp, q: 1 }] : [])], pgto).total;
  const c = $(".compra"); c.classList.toggle("foi", sel.foi);
  c.innerHTML = `<div class="miolo">${sel.foi
    ? `<p class="ok" role="status">✓ Adicionado ao carrinho</p><button type="button" class="btn claro" data-a="lista">Continuar comprando</button><button type="button" class="btn" data-a="carrinho">Ver carrinho</button>`
    : `<p class="val">${esc(pgto.nome)}${sel.meia && sel.mc ? ", com meia" : ""}<b>${rs(total)}</b></p><button type="button" class="btn" data-a="add" data-k="add">Adicionar ao carrinho</button>`}</div>`;
  if (foco) document.querySelector(`#produto [data-k="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true });
}
// confere as escolhas obrigatórias; mostra o que falta e leva até lá
function confere() {
  sel.erro = sel.merro = ""; let onde = "";
  if (!sel.cor || !sel.num) { sel.erro = !sel.cor && !sel.num ? "Escolha a cor e o número." : !sel.cor ? `Escolha a cor no número ${sel.num}.` : `Escolha o número na cor ${sel.cor.nome}.`; onde = sel.cor ? "#b-num" : "#b-cor"; }
  else if (sel.meia && !(sel.mc && sel.mn)) { sel.merro = sel.mc ? "Escolha o tamanho da meia." : "Escolha a cor da meia, ou toque em Tirar."; onde = "#b-meia"; }
  if (onde) { produto(); scrollTo(0, $(onde).getBoundingClientRect().top + scrollY - 76); }
  return !onde;
}

/* ---------- tela do carrinho ---------- */
function carrinho() {
  const foco = document.activeElement?.dataset?.k, it = itens(), soMeia = it.length > 0 && it.every(i => i.p.meia), c = contas(it, pgto);
  $("#carrinho-tela").innerHTML = `<div class="cab"><div class="miolo linha"><button type="button" class="voltar" data-a="lista">← Continuar comprando</button></div></div>
  <main class="miolo car"><h1 tabindex="-1">Carrinho</h1>${saiu ? `<p class="erro">Um item saiu do catálogo e foi retirado do carrinho.</p>` : ""}
  ${!it.length ? `<p style="margin:10px 0 22px">Seu carrinho está vazio.</p><button type="button" class="btn" data-a="lista">Ver os calçados</button>` : `
  <ul class="itens">${it.map((i, n) => `<li><img src="${esc(i.cor.foto)}" alt="${esc(i.p.nome + ", " + i.cor.nome)}" width="92" height="92"><div><h2>${esc(i.p.nome)}</h2>
    <p>Cor: ${esc(i.cor.nome)}</p>${i.cor.variante ? `<p>Variante: ${esc(i.cor.variante)}</p>` : ""}<p>Número: ${esc(i.num)}</p><p><s>${rs(i.p.cheio)}</s> ${rs(valor(i.p, pgto))} cada</p></div>
    <div class="acoes"><div class="qtd"><button type="button" data-a="menos" data-k="me${n}" data-v="${n}" aria-label="Diminuir quantidade" ${i.q < 2 ? "disabled" : ""}>−</button><input id="q${n}" data-k="q${n}" data-q="${n}" type="number" inputmode="numeric" min="1" max="99" value="${i.q}" aria-label="Quantidade de ${esc(i.p.nome)}"><button type="button" data-a="mais" data-k="ma${n}" data-v="${n}" aria-label="Aumentar quantidade">+</button></div>
    <button type="button" class="link" data-a="tirar" data-v="${n}" aria-label="Remover ${esc(i.p.nome)}">Remover</button><strong>${rs(valor(i.p, pgto) * i.q)}</strong></div></li>`).join("")}</ul>
  ${!soMeia && MEIAS.length && !it.some(i => i.p.meia) ? `<section class="junto"><h2>Leve uma meia junto</h2><div>${MEIAS.slice(0, 2).map(m => `<a href="#p-${m.id}" data-a="abrir" data-v="${m.id}"><img src="${esc(m.cores[0].foto)}" alt="" width="72" height="72"><span><b>${esc(m.nome)}</b>${rs(pix(m))} no Pix</span></a>`).join("")}</div></section>` : ""}
  <section class="bloco"><h2>Forma de pagamento</h2>${tabela(it)}</section>
  <div class="soma"><div><span>Subtotal</span><span>${rs(c.cheio)}</span></div>${c.cheio > c.total ? `<div><span>Desconto ${esc(pgto.nome)}</span><span>− ${rs(c.cheio - c.total)}</span></div>` : ""}<div><span>Frete</span><span>incluso</span></div>
    <div class="tot"><span>Total</span><span>${rs(c.total)}</span></div>${pgto.parcelas > 1 ? `<div><span>No cartão</span><span>${parcela(c.total, pgto)}</span></div>` : ""}
    <div class="met"><span>Metade inicial</span><span>${rs(c.metade)}</span></div><div><span>Metade na entrega</span><span>${rs(c.resto)}</span></div></div>
  <div id="barrado">${soMeia ? BARRADO : ""}</div>
  <a class="btn" id="finalizar" data-a="finalizar" ${soMeia ? 'role="button" tabindex="0" aria-disabled="true"' : `href="${esc(zap(mensagem(it, pgto)))}" target="_blank" rel="noopener"`}>${soMeia ? "Finalizar pedido" : "Finalizar no WhatsApp"}</a>
  <button type="button" class="btn claro" data-a="lista">${soMeia ? "Escolher um calçado" : "Continuar comprando"}</button>
  <p class="fim">Prazo de cerca de 5 dias. Trocas apenas por defeito, ou por modelo igual se houver em estoque.</p>`}</main>`;
  if (foco) document.querySelector(`#carrinho-tela [data-k="${CSS.escape(foco)}"]`)?.focus({ preventScroll: true });
}
const BARRADO = `<p class="barrado" role="alert" style="margin-bottom:16px"><b>Aproveita e leva junto com seu tênis</b>A meia é enviada com um calçado. Escolha um para finalizar.</p>`;

/* ---------- navegação (o botão voltar do navegador funciona) ---------- */
let atual = null;
const nivel = () => history.state?.d || 0;
const ir = (hash, extra) => { history.pushState({ d: nivel() + 1, ...extra }, "", hash); rota(); };
const praLista = () => { if (nivel()) history.go(-nivel()); else { history.replaceState(null, "", "#inicio"); rota(); } };
let depois = null;   // o que fazer quando a gaveta terminar de fechar
const suave = document.startViewTransition && !matchMedia("(prefers-reduced-motion:reduce)").matches;
function rota() {
  const h = decodeURIComponent(location.hash.slice(1)), p = h.startsWith("p-") && achar(h.slice(2));
  const tela = p ? "p-" + p.id : h === "carrinho" ? h : "lista", antes = atual, igual = tela === antes;
  zoomTela(p && igual && history.state?.zoom || 0);
  gavetaTela(igual && history.state?.gaveta || "");
  if (igual) { if (depois) { const d = depois; depois = null; d(); } return; }
  if (antes === "lista") { f.y = scrollY; guardaLista(); }
  atual = tela;
  const muda = () => {
    $("#lista").hidden = tela !== "lista"; $("#produto").hidden = !p; $("#carrinho-tela").hidden = tela !== "carrinho";
    document.title = (p ? p.nome + " | " : tela === "carrinho" ? "Carrinho | " : "") + LOJA.nome;
    const vis = $("#sec-vistos"), alt = tela === "lista" ? vis.offsetHeight : 0;
    if (p) abrirProduto(p); else if (tela === "carrinho") carrinho(); else mostraVistos();
    // se a faixa "Vistos" apareceu acima da coleção, compensa para a lista voltar no mesmo ponto
    scrollTo(0, tela === "lista" ? f.y + (f.y > vis.offsetTop ? vis.offsetHeight - alt : 0) : 0);
    if (tela !== "lista") $(p ? "#produto h1" : "#carrinho-tela h1").focus({ preventScroll: true });
    barra();
  };
  if (!suave || !antes) return muda();
  // a foto do card cresce até virar a foto da página (e volta)
  const id = p ? p.id : antes.slice(2);
  const card = () => [...document.querySelectorAll(`#lista .card[data-p="${CSS.escape(id)}"] .foto`)].find(e => { const r = e.getBoundingClientRect(); return r.height && r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0; });
  let marca = antes === "lista" && p ? card() : antes.startsWith("p-") && tela === "lista" ? $(".fotao") : null;
  const nome = v => { if (marca) marca.style.viewTransitionName = v; };
  nome("foto");
  const t = document.startViewTransition(() => { const tinha = marca; nome(""); muda(); marca = tinha ? (p ? $(".fotao") : card()) : null; nome("foto"); });
  t.ready.catch(() => {}); t.finished.catch(() => {}).then(() => nome(""));
}
function zoomTela(on) {
  const z = $("#zoom"); if (z.hidden === !on) return;
  z.hidden = !on; z.classList.remove("perto"); document.body.style.overflow = on ? "hidden" : "";
  if (on) { const o = document.querySelectorAll(".fotao img")[on - 1] || $(".fotao img"); if (o) { $("#zoom img").src = o.src; $("#zoom img").alt = o.alt; } $("#zoom button").focus(); }
  else $(".fotao button")?.focus({ preventScroll: true });
}

/* ---------- toques ---------- */
const mudou = () => { sel.erro = ""; sel.merro = ""; sel.foi = false; };
const ACOES = {
  cat: (v, e, el) => filtrar({ cat: v }, !!el.closest("#barra")),
  limpar: () => filtrar(LIMPO), tira: v => filtrar({ [v]: v === "fav" ? false : "" }),
  colecao: () => scrollTo(0, topoDe("#colecao")), "ir-busca": () => { scrollTo(0, topoDe("#colecao")); $("#busca").focus({ preventScroll: true }); },
  bloco: v => filtrar({ ...LIMPO, cat: v }, true), "meu-num": v => filtrar({ ...LIMPO, num: f.num === v ? "" : v }, f.num !== v),
  favs: () => filtrar({ ...LIMPO, fav: true }, true),
  fav: v => { favs = favs.includes(v) ? favs.filter(x => x !== v) : [...favs, v]; gravar(LS, "kauan-shoes-favoritos", favs); if (f.fav) vitrine(); coracoes(); },
  espia: (v, e, el) => { const c = el.closest(".card"); c.querySelector(".foto img").src = achar(c.dataset.p).cores[v].foto; c.querySelectorAll(".cores button").forEach(b => b.setAttribute("aria-pressed", b === el)); },
  passo: v => { toca = false; passo = Number(v); vaiPasso(passo); passos(); }, pausa: () => { toca = !toca; passos(); },
  filtros: () => ir(location.hash || "#inicio", { gaveta: "filtros" }), guia: () => ir(location.hash || "#inicio", { gaveta: "guia" }), "fecha-gaveta": () => history.back(),
  op: v => { const [k, x] = v.split(":"); filtrar({ [k]: f[k] === x ? "" : x }); gaveta(); }, "zera-ops": () => { filtrar({ num: "", preco: "", ordem: "" }); gaveta(); },
  "usa-cm": () => { const n = String(numCm());
    depois = atual === "lista" ? () => filtrar({ ...LIMPO, num: n }, true) : () => { const t = (sel.cor ? sel.cor.numeros : P.cores.flatMap(c => c.numeros)).find(t => abrir(t).includes(Number(n)));
      mudou(); sel.num = t || null; sel.recado = t ? "" : `O número ${n} não tem ${sel.cor ? "nesta cor" : "neste modelo"}.`; produto(); };
    history.back(); },
  abrir: v => ir("#p-" + v), carrinho: () => atual !== "carrinho" && ir("#carrinho"), voltar: praLista, lista: praLista,
  cor: v => { mudou(); sel.recado = ""; sel.cor = P.cores[v];
    if (sel.num && !sel.cor.numeros.includes(sel.num)) { sel.recado = `O número ${sel.num} não tem em ${[sel.cor.nome, sel.cor.variante].filter(Boolean).join(", ")}. Escolha outro número.`; sel.num = null; }
    produto(); },
  num: v => { mudou(); sel.recado = ""; sel.num = sel.num === v ? null : v; produto(); },
  meia: () => { mudou(); sel.meia = !sel.meia; sel.mc = sel.mn = null; produto(); },
  mcor: v => { mudou(); const [k, i] = v.split("-"); sel.mp = MEIAS[k]; sel.mc = sel.mp.cores[i]; if (!sel.mc.numeros.includes(sel.mn)) sel.mn = sel.mc.numeros.length === 1 ? sel.mc.numeros[0] : null; produto(); },
  mnum: v => { mudou(); sel.mn = v; produto(); },
  pgto: v => { trocaPgto(v); if (atual === "carrinho") carrinho(); else produto(); },
  add: () => { if (!confere()) return; escolhidos().forEach(i => por(i.p, i.cor, i.num)); sel.foi = true; produto(); },
  "so-este": (v, e, el) => { if (!confere()) e.preventDefault(); else el.href = zap(mensagem(escolhidos(), pgto)); },
  zoom: v => ir(location.hash, { zoom: Number(v) + 1 }), "fecha-zoom": () => history.back(),
  mais: v => { cesta[v].q = qtdOk(cesta[v].q + 1); salvar(); carrinho(); },
  menos: v => { cesta[v].q = qtdOk(cesta[v].q - 1); salvar(); carrinho(); },
  tirar: v => { cesta.splice(v, 1); salvar(); carrinho(); $("#carrinho-tela h1").focus({ preventScroll: true }); },
  finalizar: (v, e, el) => { if (el.getAttribute("aria-disabled")) { e.preventDefault(); $("#barrado").innerHTML = BARRADO; $("#barrado").scrollIntoView({ block: "center" }); } }
};
document.addEventListener("click", e => {
  const el = e.target.closest("[data-a]"); if (!el || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (!["so-este", "finalizar"].includes(el.dataset.a)) e.preventDefault();
  ACOES[el.dataset.a](el.dataset.v, e, el);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !$("#zoom").hidden) history.back();
  if ((e.key === "Enter" || e.key === " ") && e.target.id === "finalizar" && e.target.getAttribute("aria-disabled")) { e.preventDefault(); e.target.click(); }
});
document.addEventListener("change", e => { const q = e.target.dataset?.q; if (q !== undefined) { cesta[q].q = qtdOk(e.target.value); salvar(); carrinho(); } });
document.addEventListener("error", e => { const i = e.target; if (i.tagName === "IMG" && !i.dataset.falha) { i.dataset.falha = 1; i.src = SEM_FOTO; } }, true);
$("#zoom img").addEventListener("click", e => {
  const z = $("#zoom"), r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, b = $("#zoom .rolo");
  if (z.classList.toggle("perto")) b.scrollTo(e.target.offsetWidth * x - b.clientWidth / 2, e.target.offsetHeight * y - b.clientHeight / 2);
});
for (const id of ["#busca", "#busca2"]) $(id).addEventListener("input", e => filtrar({ busca: e.target.value }, id === "#busca2"));
$("#gaveta").addEventListener("cancel", e => { e.preventDefault(); history.back(); });
$("#gaveta").addEventListener("click", e => { if (e.target.id === "gaveta") history.back(); });
$("#gaveta").addEventListener("input", e => { if (e.target.id === "cm") { cm = Number(e.target.value); gaveta(); } });

/* ---------- início ---------- */
$("#zap").href = zap();
if (LOJA.aviso) { $("#aviso-loja").textContent = LOJA.aviso; $("#aviso-loja").hidden = false; }
history.scrollRestoration = "manual";
inicio();
const trilho = $("#trilho");
trilho.addEventListener("scroll", () => { const n = Math.round(trilho.scrollLeft / trilho.clientWidth); if (n !== passo && atual === "lista") { passo = n; passos(); } }, { passive: true });
trilho.addEventListener("pointerdown", () => { toca = false; passos(); });
function barra() { const on = atual === "lista" && $(".selos").getBoundingClientRect().top < 0; $("#barra").classList.toggle("on", on); $("#barra").inert = !on; }
addEventListener("scroll", barra, { passive: true });
addEventListener("popstate", rota);
addEventListener("pagehide", () => { if (atual === "lista") { f.y = scrollY; guardaLista(); } });
sacolas(); vitrine(); coracoes(); rota(); passos();
if (saiu) salvar();
}
