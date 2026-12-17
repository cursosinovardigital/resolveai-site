// ResolveAí — movimento e interação. Sem dependências.
(() => {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raiz = document.documentElement;

  // Entrada do hero: uma vez, no carregamento.
  requestAnimationFrame(() => raiz.classList.add('pronto'));

  // Cabeçalho ganha borda ao rolar.
  const topo = document.querySelector('.topo');
  const marcaTopo = () => topo && topo.classList.toggle('rolou', scrollY > 8);
  addEventListener('scroll', marcaTopo, { passive: true }); marcaTopo();

  // Menu de celular.
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('nav');
  if (menuBtn && nav) {
    const fecha = () => { nav.classList.remove('aberto'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir menu'); document.body.style.overflow = ''; };
    menuBtn.addEventListener('click', () => {
      const abrir = menuBtn.getAttribute('aria-expanded') !== 'true';
      if (!abrir) return fecha();
      nav.classList.add('aberto'); menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', 'Fechar menu'); document.body.style.overflow = 'hidden';
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) fecha(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') fecha(); });
    matchMedia('(min-width: 901px)').addEventListener('change', fecha);
  }

  // Momento 1: a frase acende palavra por palavra enquanto a seção passa.
  const frase = document.querySelector('.frase');
  if (frase && !reduz) {
    const palavras = [...frase.querySelectorAll('h2 .p')];
    let ativo = false;
    const atualiza = () => {
      const r = frase.getBoundingClientRect();
      const total = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, (-r.top + innerHeight * .15) / (total * .7)));
      const n = Math.round(p * palavras.length);
      palavras.forEach((w, i) => w.classList.toggle('acesa', i < n));
      if (ativo) requestAnimationFrame(atualiza);
    };
    new IntersectionObserver(([e]) => { ativo = e.isIntersecting; if (ativo) requestAnimationFrame(atualiza); }).observe(frase);
  } else if (frase) {
    frase.querySelectorAll('h2 .p').forEach(w => w.classList.add('acesa'));
  }

  // Momento 2: capítulos do mop trocam a foto fixa ao lado.
  const caps = document.querySelectorAll('.capitulo');
  const fotos = document.querySelectorAll('.capitulos .palco img');
  if (caps.length && fotos.length) {
    const ativa = i => {
      caps.forEach((c, j) => c.classList.toggle('ativo', j === i));
      fotos.forEach((f, j) => f.classList.toggle('ativa', j === i));
    };
    ativa(0);
    const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) ativa([...caps].indexOf(e.target)); }), { rootMargin: '-45% 0px -45% 0px' });
    caps.forEach(c => obs.observe(c));
  }

  // Galeria da página de produto.
  const principal = document.querySelector('.galeria .principal img');
  document.querySelectorAll('.miniaturas button').forEach(b => b.addEventListener('click', () => {
    if (!principal || b.getAttribute('aria-current') === 'true') return;
    document.querySelectorAll('.miniaturas button').forEach(x => x.setAttribute('aria-current', String(x === b)));
    const troca = () => {
      principal.srcset = b.dataset.srcset; principal.src = b.dataset.src; principal.alt = b.dataset.alt;
      principal.closest('.principal').classList.toggle('branco', b.dataset.branco === '1');
      principal.classList.remove('saindo');
    };
    if (reduz) return troca();
    principal.classList.add('saindo');
    setTimeout(troca, 220);
  }));

  // Quantidade + mensagem pronta no WhatsApp.
  const compra = document.querySelector('.compra[data-preco]');
  if (compra) {
    const out = compra.querySelector('output');
    const total = compra.querySelector('.total b');
    const botoes = document.querySelectorAll('[data-pedido]');
    const preco = Number(compra.dataset.preco);
    const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    let q = 1;
    const atualiza = () => {
      out.value = q; out.textContent = q;
      total.textContent = brl(preco * q);
      botoes.forEach(b => {
        const msg = `Olá! Quero ${q} × ${compra.dataset.nome} (${brl(preco)} cada, total ${brl(preco * q)}). Como faço o pedido?`;
        b.href = b.dataset.pedido.replace('MENSAGEM', encodeURIComponent(msg));
      });
    };
    compra.querySelector('[data-menos]').addEventListener('click', () => { q = Math.max(1, q - 1); atualiza(); });
    compra.querySelector('[data-mais]').addEventListener('click', () => { q = Math.min(20, q + 1); atualiza(); });
    atualiza();
  }

  // Barra de compra no celular aparece quando o botão principal sai da tela.
  const barra = document.querySelector('.barra-compra');
  const alvo = document.querySelector('.compra, .info .btn');
  if (barra && alvo) new IntersectionObserver(([e]) => barra.classList.toggle('visivel', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(alvo);
})();

// Enquanto o WhatsApp da loja não for configurado, os botões avisam em vez de abrir um número inventado.
(() => {
  const aviso = document.querySelector('.aviso-wa');
  let t;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#whatsapp-nao-configurado"]');
    if (!a || !aviso) return;
    e.preventDefault();
    aviso.hidden = false; clearTimeout(t); t = setTimeout(() => { aviso.hidden = true; }, 4200);
  });
})();

// Player do vídeo do produto: botão grande de play, controles nativos depois do primeiro toque.
(() => {
  document.querySelectorAll('.player').forEach(pl => {
    const v = pl.querySelector('video'), b = pl.querySelector('.play');
    if (!v || !b) return;
    b.addEventListener('click', () => { v.controls = true; v.play(); });
    v.addEventListener('play', () => pl.classList.add('tocando'));
    v.addEventListener('ended', () => { pl.classList.remove('tocando'); v.controls = false; v.load(); });
  });
})();
