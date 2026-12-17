// Gera o site estático da ResolveAí: index.html + produto/<slug>.html
// Uso: node src/build.mjs   (sem dependências; Node 18+)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loja } from './config.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { produtos } = JSON.parse(fs.readFileSync(path.join(RAIZ, 'src/produtos.json'), 'utf8'));
const icones = JSON.parse(fs.readFileSync(path.join(RAIZ, 'src/icones.json'), 'utf8'));
const VERSAO = Date.now().toString(36);

// ---------- utilidades ----------
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const precoHtml = v => { const [r, c] = v.toFixed(2).split('.'); return `<span class="preco"><small>R$</small>${r},${c}</span>`; };
const proprios = produtos.filter(p => p.tipo === 'proprio');
const afiliados = produtos.filter(p => p.tipo === 'afiliado');
const menorPreco = Math.min(...proprios.map(p => p.preco));
const base = loja.dominio ? `https://${loja.dominio}` : '';

function wa(msg) {
  if (!loja.whatsapp) return '#whatsapp-nao-configurado';
  return `https://wa.me/${loja.whatsapp.replace(/\D/g, '')}?text=${msg === 'MENSAGEM' ? 'MENSAGEM' : encodeURIComponent(msg)}`;
}

function img(p, foto, { pre = '', sizes = '(max-width: 600px) 100vw, 25vw', classe = '', eager = false, vt = '' } = {}) {
  const src = w => `${pre}assets/img/${foto.arq}-${w}.webp`;
  const ws = foto.larguras;
  const dims = { carregador: [704, 878], copo: [720, 900], luminarias: [720, 900], silicone: [720, 900], 'mop-uso': [720, 905], 'mop-pecas': [600, 600], 'mop-slide-4': [1080, 1350], 'mop-slide-3': [1080, 1350], 'espremedor-2': [800, 800], 'espremedor-1': [496, 496], 'espremedor-3': [320, 320], 'picador-2': [800, 800], 'picador-1': [651, 651] }[foto.arq] || [800, 800];
  return `<img src="${src(ws[ws.length - 1])}" srcset="${ws.map(w => `${src(w)} ${w}w`).join(', ')}" sizes="${sizes}" width="${dims[0]}" height="${dims[1]}" alt="${esc(foto.alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${classe ? ` class="${classe}"` : ''}${vt ? ` style="view-transition-name: ${vt}"` : ''}>`;
}

const I = {
  seta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  externo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none" opacity=".12"/><path d="m7.5 12.5 3 3 6-6.5"/></svg>',
  caminhao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/></svg>',
  cartao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/></svg>',
  conversa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M8.5 11h7M8.5 14h4"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  loja: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/></svg>',
  email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
};
const marcaSvg = (id, cor = 'currentColor') => icones[id] ? `<svg viewBox="0 0 24 24" aria-hidden="true" fill="${cor}"><path d="${icones[id].path}"/></svg>` : '';

// ---------- partes comuns ----------
function head({ titulo, descricao, pre, url, imagem = 'assets/img/compartilhar.jpg', extra = '' }) {
  const abs = u => base ? `${base}/${u}` : `${pre}${u}`;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<meta name="theme-color" content="#072018">
${base ? `<link rel="canonical" href="${base}/${url}">` : ''}
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="ResolveAí">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:image" content="${abs(imagem)}">
${base ? `<meta property="og:url" content="${base}/${url}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="${pre}favicon.png">
<link rel="apple-touch-icon" href="${pre}apple-touch-icon.png">
<link rel="preload" href="${pre}assets/fonts/jakarta-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${pre}assets/fonts/inter-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${pre}assets/css/site.css?v=${VERSAO}">
${extra}
</head>`;
}

function topo(pre, naHome) {
  const h = s => naHome ? s : `${pre}index.html${s}`;
  return `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <div class="wrap">
    <a class="marca" href="${pre}index.html" aria-label="ResolveAí, página inicial"><img src="${pre}assets/img/logo-header.png" width="623" height="140" alt="ResolveAí"></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Abrir menu"><span></span></button>
    <nav class="nav" id="nav" aria-label="Principal">
      <a href="${h('#produtos')}">Produtos</a>
      <a href="${h('#achados')}">Achados Shopee</a>
      <a href="${h('#como-funciona')}">Como funciona</a>
      <a href="${h('#contato')}">Contato</a>
      <a class="btn" href="${wa('Olá! Vim pelo site da ResolveAí e quero fazer um pedido.')}" data-wa>${marcaSvg('whatsapp')}Chamar no WhatsApp</a>
    </nav>
  </div>
</header>`;
}

function rodape(pre) {
  const redes = loja.redes.filter(r => r.url);
  return `<footer class="rodape">
  <div class="wrap">
    <div class="grade">
      <div>
        <img src="${pre}assets/img/logo-quadrado-192.webp" width="192" height="192" alt="" loading="lazy">
        <p class="slogan">${esc(loja.slogan)}.</p>
        <p>Loja de ${esc(loja.cidade)}, com envio para todo o Brasil. Pagamento no Pix ou cartão.</p>
      </div>
      <div><h3>Loja</h3><ul>
        <li><a href="${pre}index.html#produtos">Produtos da casa</a></li>
        <li><a href="${pre}index.html#achados">Achados Shopee</a></li>
        <li><a href="${pre}index.html#como-funciona">Como funciona</a></li>
      </ul></div>
      <div><h3>Canais oficiais</h3><ul>
        ${redes.map(r => `<li><a href="${r.url}" target="_blank" rel="noopener">${esc(r.nome)} ${esc(r.usuario)}</a></li>`).join('\n        ')}
        <li><a href="${loja.mercadoLivre}" target="_blank" rel="noopener">Vitrine no Mercado Livre</a></li>
      </ul></div>
      <div><h3>Contato</h3><ul>
        <li><a href="mailto:${loja.email}">${loja.email}</a></li>
        <li><a href="${wa('Olá! Vim pelo site da ResolveAí.')}" data-wa>WhatsApp da loja</a></li>
        <li><span>${esc(loja.cidade)}</span></li>
      </ul></div>
    </div>
    <div class="base">
      <span>© ${new Date().getFullYear()} ResolveAí. ${esc(loja.assinatura)}</span>
      <span>Os achados da Shopee usam links de afiliado: a compra é feita na Shopee e a ResolveAí pode receber comissão.</span>
    </div>
  </div>
</footer>
<div class="aviso-wa" role="status" aria-live="polite" hidden>WhatsApp da loja ainda não configurado. Troque em <code>src/config.mjs</code> (TROCAR AQUI).</div>
<script src="${pre}assets/js/site.js?v=${VERSAO}" defer></script>
</body>
</html>`;
}

function cartaoProprio(p, pre = '') {
  return `<a class="cartao" href="${pre}produto/${p.slug}.html">
        <div class="foto">${img(p, p.fotos[0], { pre, vt: `foto-${p.slug}` })}</div>
        <div class="corpo">
          <span class="cat">${esc(p.categoria)}</span>
          <h3>${esc(p.nome)}</h3>
          <p>${esc(p.curto)}</p>
          <div class="rodape-cartao">${precoHtml(p.preco)}<span class="ir" aria-hidden="true">${I.seta}</span></div>
        </div>
      </a>`;
}

function cartaoAfiliado(p, pre = '') {
  return `<article class="cartao cartao-achado">
        <a class="foto${/espremedor|mop-pecas|picador-1/.test(p.fotos[0].arq) ? '' : ' cobre'}" href="${pre}produto/${p.slug}.html" tabindex="-1" aria-hidden="true">${img(p, p.fotos[0], { pre, sizes: '(max-width: 600px) 100vw, 33vw', vt: `foto-${p.slug}` })}</a>
        <div class="corpo">
          <span class="selo-shopee">${marcaSvg('shopee')}Fecha na Shopee</span>
          <h3><a class="titulo-link" href="${pre}produto/${p.slug}.html">${esc(p.nome)}</a></h3>
          <p>${esc(p.curto)}</p>
          <div class="rodape-cartao">${precoHtml(p.preco)}
            <a class="btn btn--shopee" href="${p.link}" target="_blank" rel="sponsored noopener">Comprar na Shopee${I.externo}</a></div>
        </div>
      </article>`;
}

// ---------- página inicial ----------
function home() {
  const pre = '';
  const mop = produtos.find(p => p.slug === 'mop-giratorio-14l');
  const esp = produtos.find(p => p.slug === 'espremedor-eletrico-usb');
  const copo = produtos.find(p => p.slug === 'copo-termico-inox');
  const caps = [
    { foto: { arq: 'mop-uso', larguras: [480, 720], alt: mop.fotos[0].alt }, titulo: 'Centrífuga de inox no balde', texto: 'Você molha o mop, centrifuga no próprio balde de 14 litros e passa no chão. A mão não encosta na água suja.' },
    { foto: { arq: 'mop-slide-3', larguras: [640, 1080], alt: 'Mop giratório passando embaixo de um sofá' }, titulo: 'Microfibra que vai embaixo dos móveis', texto: 'O refil de microfibra pega a sujeira de verdade e o cabo alcança embaixo do sofá e da cama sem você se abaixar.' },
    { foto: { arq: 'mop-slide-4', larguras: [640, 1080], alt: mop.fotos[2].alt }, titulo: 'Já vem com 2 refis', texto: 'Um no uso e outro de reserva, sem comprar separado.' },
  ];
  const pix = loja.pix ? `Pague no Pix (chave ${esc(loja.pix)}) ou no cartão.` : 'Pague no Pix ou no cartão. A chave Pix vai na conversa, junto com o pedido.';
  const frete = loja.frete ? esc(loja.frete) : 'O frete e o prazo são calculados pelo seu CEP e informados no WhatsApp antes de você pagar.';
  const redeCartao = r => {
    const cor = '#' + (icones[r.id]?.hex || '0E1A14');
    const fundo = r.id === 'instagram' ? 'background: radial-gradient(circle at 30% 110%, #FFD600 0%, #FF7A00 25%, #FF0069 55%, #D300C5 85%)' : `background: ${cor}`;
    const dentro = `<span class="ico" style="${fundo}">${marcaSvg(r.id, '#fff')}</span><span><b>${esc(r.nome)}</b><span>${esc(r.usuario)}</span></span>`;
    return r.url ? `<a class="rede" href="${r.url}" target="_blank" rel="noopener">${dentro}</a>` : `<div class="rede">${dentro}</div>`;
  };
  const org = { '@context': 'https://schema.org', '@type': 'Store', name: 'ResolveAí', slogan: loja.slogan, email: loja.email, address: { '@type': 'PostalAddress', addressLocality: 'Guarulhos', addressRegion: 'SP', addressCountry: 'BR' }, sameAs: loja.redes.filter(r => r.url).map(r => r.url).concat(loja.mercadoLivre), ...(base ? { url: base, logo: `${base}/assets/img/logo-quadrado-512.webp` } : {}) };

  return `${head({ titulo: 'ResolveAí | Acessórios para casa e celular, de Guarulhos para todo o Brasil', descricao: `Carregador turbo, utensílios de silicone, copo térmico e luminárias com sensor, a partir de ${brl(menorPreco)}. Pedido pelo WhatsApp, Pix ou cartão, envio para todo o Brasil.`, pre, url: '', extra: `<script type="application/ld+json">${JSON.stringify(org)}</script>` })}
<body>
${topo(pre, true)}
<main id="conteudo">

  <section class="hero" aria-labelledby="titulo-hero">
    <div class="wrap">
      <div>
        <span class="olho" data-entra style="--i:0">${esc(loja.slogan)}</span>
        <h1 id="titulo-hero" data-entra style="--i:1">Acessórios para casa e celular que <em>resolvem</em> o dia a dia.</h1>
        <p class="lead" data-entra style="--i:2">Venda direta da loja, de ${esc(loja.cidade)} para todo o Brasil. Você escolhe, chama no WhatsApp e paga no Pix ou no cartão.</p>
        <div class="hero-acoes" data-entra style="--i:3">
          <a class="btn btn--grande" href="#produtos">Ver os produtos<span class="seta">${I.seta}</span></a>
          <a class="btn btn--grande btn--claro" href="#achados">Achados da Shopee</a>
        </div>
        <div class="hero-fatos" data-entra style="--i:4">
          <span>${I.cartao}<span>A partir de <b>${brl(menorPreco)}</b></span></span>
          <span>${I.conversa}<span><b>Pix e cartão</b></span></span>
          <span>${I.caminhao}<span>Envio para <b>todo o Brasil</b></span></span>
        </div>
      </div>
      <div class="mosaico">
        <figure style="--i:0"><a href="produto/${copo.slug}.html" aria-label="${esc(copo.nome)}">${img(copo, { arq: 'copo-capa', larguras: [720], alt: copo.fotos[0].alt }, { sizes: '(max-width: 900px) 100vw, 26vw', eager: true })}</a></figure>
        <figure class="branco" style="--i:1"><a href="produto/${mop.slug}.html" aria-label="${esc(mop.nome)}">${img(mop, mop.fotos[1], { sizes: '(max-width: 900px) 50vw, 20vw', eager: true })}</a></figure>
        <figure class="branco" style="--i:2"><a href="produto/${esp.slug}.html" aria-label="${esc(esp.nome)}">${img(esp, esp.fotos[0], { sizes: '(max-width: 900px) 50vw, 20vw', eager: true })}</a></figure>
      </div>
    </div>
  </section>

  <section class="secao fundo-2" id="produtos" aria-labelledby="titulo-produtos">
    <div class="wrap">
      <div class="cab-secao">
        <div><span class="olho">Venda direta da loja</span><h2 id="titulo-produtos">Produtos da casa, com preço direto da loja.</h2></div>
        <p>Sem taxa de marketplace no meio. O pedido fecha com a gente pelo WhatsApp, no Pix ou no cartão.</p>
      </div>
      <div class="grade-produtos">
      ${proprios.map(p => cartaoProprio(p)).join('\n      ')}
      </div>
    </div>
  </section>

  <section class="frase" aria-labelledby="titulo-frase">
    <div class="fixo">
      <div class="wrap">
        <h2 id="titulo-frase">${'Quebrou, faltou? Resolve aí.'.split(' ').map((w, i) => `<span class="p${i >= 2 ? ' laranja' : ''}">${w}</span>`).join(' ')}</h2>
        <div class="fatos-frase">
          <div>${I.pin}<h3>Saímos de ${esc(loja.cidade)}</h3><p>Envio para qualquer cidade do Brasil.</p></div>
          <div>${I.cartao}<h3>Pix ou cartão</h3><p>Você escolhe como pagar na hora de fechar o pedido.</p></div>
          <div>${I.conversa}<h3>Atendimento direto</h3><p>Pedido e dúvidas no WhatsApp da loja, sem robô no meio.</p></div>
        </div>
      </div>
    </div>
  </section>

  <section class="secao" id="achados" aria-labelledby="titulo-achados">
    <div class="wrap">
      <div class="cab-secao">
        <div><span class="olho">Achados Shopee</span><h2 id="titulo-achados">Achados que a gente indica, com compra pela Shopee.</h2></div>
        <p>Estes não saem do nosso estoque: o botão leva para o anúncio na Shopee, e o pagamento e o envio são feitos por lá.</p>
      </div>
      <div class="grade-achados">
      ${afiliados.map(p => cartaoAfiliado(p)).join('\n      ')}
      </div>
      <p class="aviso-afiliado">Links de afiliado: quando você compra por eles, a ResolveAí pode receber uma comissão da Shopee, sem custo a mais para você.</p>
    </div>
  </section>

  <section class="capitulos" aria-labelledby="titulo-mop">
    <div class="wrap">
      <div class="grade">
        <div class="palco" aria-hidden="true">
          ${caps.map((c, i) => img(mop, c.foto, { sizes: '45vw', classe: i === 0 ? 'ativa' : '' })).join('\n          ')}
        </div>
        <div class="texto">
          <header><span class="olho">Achado da semana</span><h2 id="titulo-mop">${esc(mop.nome)}: chão limpo sem se ajoelhar.</h2></header>
          ${caps.map((c, i) => `<div class="capitulo">
            <div class="foto-celular">${img(mop, c.foto, { sizes: '100vw' })}</div>
            <span class="num">0${i + 1}</span><h3>${esc(c.titulo)}</h3><p>${esc(c.texto)}</p>
          </div>`).join('\n          ')}
          <div class="fim">
            ${precoHtml(mop.preco)}
            <div class="hero-acoes" style="margin:0">
              <a class="btn btn--shopee btn--grande" href="${mop.link}" target="_blank" rel="sponsored noopener">Comprar na Shopee${I.externo}</a>
              <a class="btn btn--contorno btn--grande" href="produto/${mop.slug}.html">Ver detalhes do mop</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="secao fundo-2 comprar" id="como-funciona" aria-labelledby="titulo-comprar">
    <div class="wrap">
      <div class="grade">
        <div class="retrato"><img src="assets/img/apresentadora-1088.webp" srcset="assets/img/apresentadora-640.webp 640w, assets/img/apresentadora-1088.webp 1088w" sizes="(max-width: 900px) 100vw, 40vw" width="1088" height="1920" alt="Apresentadora da ResolveAí sorrindo, de camiseta verde" loading="lazy" decoding="async"></div>
        <div>
          <span class="olho">Como funciona</span>
          <h2 id="titulo-comprar">Do clique até a sua casa em quatro passos.</h2>
          <ol class="passos">
            <li><div><h3>Escolha o produto</h3><p>Veja as fotos, o preço e o que vem no kit.</p></div></li>
            <li><div><h3>Chame no WhatsApp</h3><p>O botão "Comprar" já manda a mensagem com o produto, a quantidade e o preço.</p></div></li>
            <li><div><h3>Pague no Pix ou cartão</h3><p>${pix}</p></div></li>
            <li><div><h3>Receba em casa</h3><p>${frete}</p></div></li>
          </ol>
          ${loja.trocas ? `<p class="lead" style="margin:-10px 0 28px"><b>Trocas:</b> ${esc(loja.trocas)}</p>` : ''}
          <a class="btn btn--grande btn--escuro" href="${wa('Olá! Vim pelo site da ResolveAí e quero fazer um pedido.')}" data-wa>${marcaSvg('whatsapp')}Fazer meu pedido no WhatsApp</a>
        </div>
      </div>
    </div>
  </section>

  <section class="secao redes" id="contato" aria-labelledby="titulo-contato">
    <div class="wrap">
      <div class="grade">
        <div>
          <span class="olho">Canais oficiais</span>
          <h2 id="titulo-contato">Os canais oficiais da ResolveAí.</h2>
          <p class="lead" style="margin-top:18px">Os vídeos de demonstração saem primeiro no Instagram e no TikTok. Se encontrar a ResolveAí em outro perfil, não é a gente.</p>
          <div class="contatos">
            <a class="btn btn--contorno" href="mailto:${loja.email}">${I.email}${loja.email}</a>
          </div>
        </div>
        <div class="lista-redes">
          ${loja.redes.map(redeCartao).join('\n          ')}
          <a class="rede" href="${loja.mercadoLivre}" target="_blank" rel="noopener"><span class="ico" style="background:var(--tinta)">${I.loja.replace('stroke="currentColor"', 'stroke="#fff"')}</span><span><b>Mercado Livre</b><span>Vitrine da loja</span></span></a>
          <a class="rede" href="mailto:${loja.email}"><span class="ico" style="background:var(--verde-800)">${I.email.replace('stroke="currentColor"', 'stroke="#fff"')}</span><span><b>E-mail</b><span>${loja.email}</span></span></a>
        </div>
      </div>
    </div>
  </section>

</main>
${rodape(pre)}`;
}

// ---------- página de produto ----------
function paginaProduto(p) {
  const pre = '../';
  const proprio = p.tipo === 'proprio';
  const branco = f => /espremedor|picador|mop-pecas/.test(f.arq);
  const outros = [...produtos.filter(x => x.tipo === p.tipo && x !== p), ...produtos.filter(x => x.tipo !== p.tipo)].slice(0, 3);
  const msgBase = `Olá! Quero 1 × ${p.nome} (${brl(p.preco)}). Como faço o pedido?`;
  const linkPedido = loja.whatsapp ? wa('MENSAGEM') : '#whatsapp-nao-configurado';
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.nome, description: p.curto, image: p.fotos.map(f => `${base || ''}/assets/img/${f.arq}-${f.larguras[f.larguras.length - 1]}.webp`), brand: proprio ? { '@type': 'Brand', name: 'ResolveAí' } : undefined, offers: { '@type': 'Offer', priceCurrency: 'BRL', price: p.preco.toFixed(2), availability: 'https://schema.org/InStock', url: proprio ? (base ? `${base}/produto/${p.slug}.html` : undefined) : p.link } };
  const selos = proprio
    ? [[I.pin, `Envio de ${loja.cidade}`, 'Para todo o Brasil'], [I.cartao, 'Pix ou cartão', 'Você escolhe ao fechar'], [I.conversa, 'Pedido no WhatsApp', 'Atendimento da loja']]
    : [[marcaSvg('shopee'), 'Compra na Shopee', 'Pagamento e envio por lá'], [I.check, 'Foto real do anúncio', 'Produto como na Shopee'], [I.conversa, 'Dúvida antes?', `Fale com a gente: ${loja.redes[0].usuario}`]];

  return `${head({ titulo: `${p.nome} por ${brl(p.preco)} | ResolveAí`, descricao: `${p.curto} ${brl(p.preco)}. ${proprio ? 'Venda direta da ResolveAí: pedido no WhatsApp, Pix ou cartão, envio para todo o Brasil.' : 'Achado indicado pela ResolveAí, com compra pela Shopee.'}`, pre, url: `produto/${p.slug}.html`, imagem: `assets/img/${p.fotos[0].arq}-${p.fotos[0].larguras[p.fotos[0].larguras.length - 1]}.webp`, extra: `<script type="application/ld+json">${JSON.stringify(ld)}</script>` })}
<body>
${topo(pre, false)}
<main id="conteudo">
  <section class="produto" aria-labelledby="titulo-produto">
    <div class="wrap">
      <nav class="migalha" aria-label="Você está em"><a href="../index.html">Início</a><span aria-hidden="true">/</span><a href="../index.html#${proprio ? 'produtos' : 'achados'}">${proprio ? 'Produtos da casa' : 'Achados Shopee'}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.nome)}</span></nav>
      <div class="grade">
        <div class="galeria">
          <div class="principal${branco(p.fotos[0]) ? ' branco' : ''}">${img(p, p.fotos[0], { pre, sizes: '(max-width: 900px) 100vw, 50vw', eager: true, vt: `foto-${p.slug}` })}</div>
          ${p.fotos.length > 1 ? `<div class="miniaturas" role="group" aria-label="Fotos do produto">${p.fotos.map((f, i) => {
            const ws = f.larguras; const s = w => `${pre}assets/img/${f.arq}-${w}.webp`;
            return `<button type="button" aria-current="${i === 0}" aria-label="Ver foto ${i + 1} de ${p.fotos.length}" data-src="${s(ws[ws.length - 1])}" data-srcset="${ws.map(w => `${s(w)} ${w}w`).join(', ')}" data-alt="${esc(f.alt)}" data-branco="${branco(f) ? 1 : 0}"><img src="${s(ws[0])}" alt="" width="84" height="84" loading="lazy"></button>`;
          }).join('')}</div>` : ''}
        </div>
        <div class="info">
          ${proprio ? `<span class="olho">${esc(p.categoria)} · venda direta</span>` : `<span class="selo-shopee">${marcaSvg('shopee')}Achado Shopee · fecha na Shopee</span>`}
          <h1 id="titulo-produto">${esc(p.nome)}</h1>
          <div class="preco-grande">${precoHtml(p.preco)}</div>
          <p class="condicoes">${proprio ? `Pix ou cartão. ${loja.frete ? esc(loja.frete) : 'Frete e prazo pelo seu CEP, informados no WhatsApp.'}` : 'Preço do anúncio na Shopee; pode mudar por lá.'}</p>
          <ul class="beneficios">${p.beneficios.map(b => `<li>${I.check}<span>${esc(b)}</span></li>`).join('')}</ul>
          ${proprio ? `<div class="compra" data-preco="${p.preco}" data-nome="${esc(p.nome)}">
            <div class="qtd-linha"><label id="rotulo-qtd">Quantidade</label>
              <div class="qtd" role="group" aria-labelledby="rotulo-qtd"><button type="button" data-menos aria-label="Diminuir quantidade">−</button><output aria-live="polite">1</output><button type="button" data-mais aria-label="Aumentar quantidade">+</button></div></div>
            <p class="total">Total: <b>${brl(p.preco)}</b></p>
            <a class="btn btn--grande" href="${loja.whatsapp ? wa(msgBase) : '#whatsapp-nao-configurado'}" data-pedido="${linkPedido}" data-wa>${marcaSvg('whatsapp')}Comprar pelo WhatsApp</a>
            <p class="nota">A mensagem já vai com o produto, a quantidade e o preço.</p>
          </div>` : `<div class="compra">
            <a class="btn btn--grande btn--shopee" href="${p.link}" target="_blank" rel="sponsored noopener">Comprar na Shopee${I.externo}</a>
            <p class="nota">Link de afiliado: a compra, o pagamento e o envio são feitos pela Shopee, e a ResolveAí pode receber comissão.</p>
          </div>`}
          <div class="selos">${selos.map(([ic, t, d]) => `<div>${ic}<span><b>${esc(t)}</b><br>${esc(d)}</span></div>`).join('')}</div>
          ${p.video ? `<p class="demo"><a class="link" href="#video">${I.seta.replace('<path d="M5 12h14M13 6l6 6-6 6"/>', '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>')}Ver o vídeo do produto</a></p>` : ''}
          <p class="demo">Mais demonstrações no <a class="link" href="${loja.redes[1].url}" target="_blank" rel="noopener">TikTok ${loja.redes[1].usuario}</a> e no <a class="link" href="${loja.redes[0].url}" target="_blank" rel="noopener">Instagram ${loja.redes[0].usuario}</a>.</p>
        </div>
      </div>
    </div>
  </section>

  ${p.video ? `<section class="secao video-produto" id="video" aria-labelledby="titulo-video">
    <div class="wrap">
      <div class="grade">
        <div class="player">
          <video src="${pre}assets/video/${p.video}.mp4" poster="${pre}assets/video/${p.video}-capa.webp" preload="none" playsinline width="720" height="1280" aria-label="Vídeo de demonstração: ${esc(p.nome)}"></video>
          <button class="play" type="button" aria-label="Assistir ao vídeo de ${esc(p.nome)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></button>
        </div>
        <div>
          <span class="olho">Veja em uso</span>
          <h2 id="titulo-video">${esc(p.nome)} na prática.</h2>
          <p>${esc(p.curto)} No vídeo, a apresentadora da ResolveAí mostra como ele funciona.</p>
          <div class="hero-acoes">
            ${proprio
              ? `<a class="btn btn--grande" href="${loja.whatsapp ? wa(msgBase) : '#whatsapp-nao-configurado'}" data-wa>${marcaSvg('whatsapp')}Comprar pelo WhatsApp</a>`
              : `<a class="btn btn--grande" href="${p.link}" target="_blank" rel="sponsored noopener">Comprar na Shopee${I.externo}</a>`}
          </div>
        </div>
      </div>
    </div>
  </section>` : ''}

  <section class="secao fundo-2 veja" aria-labelledby="titulo-veja">
    <div class="wrap">
      <div class="cab-secao"><div><span class="olho">Mais da loja</span><h2 id="titulo-veja">Veja também.</h2></div><p><a class="link" href="../index.html#produtos">Ver todos os produtos ${I.seta}</a></p></div>
      <div class="grade-achados">
        ${outros.map(o => o.tipo === 'proprio' ? cartaoProprio(o, pre) : cartaoAfiliado(o, pre)).join('\n        ')}
      </div>
    </div>
  </section>
</main>
<div class="barra-compra">${precoHtml(p.preco)}${proprio
    ? `<a class="btn" href="${loja.whatsapp ? wa(msgBase) : '#whatsapp-nao-configurado'}" data-pedido="${linkPedido}" data-wa>${marcaSvg('whatsapp')}Comprar</a>`
    : `<a class="btn btn--shopee" href="${p.link}" target="_blank" rel="sponsored noopener">Comprar na Shopee${I.externo}</a>`}</div>
${rodape(pre)}`;
}

// ---------- gravar ----------
fs.writeFileSync(path.join(RAIZ, 'index.html'), home());
fs.mkdirSync(path.join(RAIZ, 'produto'), { recursive: true });
for (const p of produtos) fs.writeFileSync(path.join(RAIZ, 'produto', `${p.slug}.html`), paginaProduto(p));
if (loja.dominio) fs.writeFileSync(path.join(RAIZ, 'CNAME'), loja.dominio + '\n');
console.log(`Site gerado: index.html + ${produtos.length} páginas de produto${loja.whatsapp ? '' : ' (WhatsApp ainda não configurado)'}.`);
