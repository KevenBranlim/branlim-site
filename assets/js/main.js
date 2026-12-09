/* ===================== CONFIGURAÇÃO — edite aqui ===================== */
const CONFIG = {
  cidade:        "Estreito/MA",
  duracao:       "00:41",                 // ex.: "01:30" (vazio = não aparece)
  whatsapp:      "5599991540347",         // só números, com DDI+DDD
  whatsappTexto: "(99) 99154-0347",     // como o número aparece na página
  email:         "kevenbranlim@hotmail.com",
  instagram:     "branlimm",        // sem o @
  showreel:      "https://youtu.be/AU0lhWTPHEs",  // link do YouTube, Vimeo ou arquivo .mp4
  corDestaque:   "#2C5A82"                // #2C5A82 · #16324B · #E6D3A3
  // Vídeo de fundo do topo: os caminhos ficam no próprio <video id="hero-video"> do index.html
};
/* ===================================================================== */

(function(){
  const $ = s => document.querySelector(s);
  document.documentElement.style.setProperty('--accent', CONFIG.corDestaque);
  document.querySelectorAll('[data-cfg]').forEach(el => { const v = CONFIG[el.dataset.cfg]; if (v) el.textContent = v; });
  $('#ano').textContent = new Date().getFullYear();

  // Links de contato
  const real = v => v && !v.startsWith('[');
  if (real(CONFIG.duracao)) $('.meta__dur').hidden = false;
  if (CONFIG.whatsapp) $('#lnk-whats').href = 'https://wa.me/' + CONFIG.whatsapp;
  if (real(CONFIG.email)) $('#lnk-email').href = 'mailto:' + CONFIG.email;
  if (real(CONFIG.instagram)) $('#lnk-insta').href = 'https://instagram.com/' + CONFIG.instagram;

  // Timecode "REC" correndo no hero
  const tc = $('#tc'), t0 = performance.now(), p = n => String(n).padStart(2, '0');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      const f = Math.floor((performance.now() - t0) / (1000 / 24)); // 24 fps
      tc.textContent = p(Math.floor(f / 86400)) + ':' + p(Math.floor(f / 1440) % 60) + ':' + p(Math.floor(f / 24) % 60) + ':' + p(f % 24);
    }, 1000 / 24);
  }

  // Showreel: YouTube, Vimeo ou .mp4
  function embedUrl(u){
    let m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    if (m) return { type: 'iframe', src: 'https://www.youtube.com/embed/' + m[1] + '?autoplay=1&rel=0' };
    m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (m) return { type: 'iframe', src: 'https://player.vimeo.com/video/' + m[1] + '?autoplay=1' };
    return { type: 'video', src: u };
  }
  $('#play').addEventListener('click', () => {
    const player = $('#player');
    if (!CONFIG.showreel) { player.querySelector('.player__label--l').textContent = 'Showreel em breve'; return; }
    const e = embedUrl(CONFIG.showreel);
    const el = document.createElement(e.type);
    el.src = e.src;
    if (e.type === 'iframe') { el.allow = 'autoplay; fullscreen; picture-in-picture'; el.allowFullscreen = true; el.title = 'Showreel BRANLIM Films'; }
    else { el.controls = true; el.autoplay = true; el.playsInline = true; }
    player.appendChild(el);
  });

  // Trabalhos: vídeo abre na janela por cima do site
  const lb = $('#lightbox'), lbFrame = $('#lightbox-frame');
  function closeLightbox(){ if (lb.open) lb.close(); }
  lb.addEventListener('close', () => { lbFrame.innerHTML = ''; });          // para o vídeo ao fechar
  lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); }); // clique fora fecha
  lb.querySelector('.lightbox__close').addEventListener('click', closeLightbox);
  document.querySelectorAll('[data-video]').forEach(card => {
    card.addEventListener('click', ev => {
      if (typeof lb.showModal !== 'function') return; // navegador antigo: segue o link
      ev.preventDefault();
      const e = embedUrl(card.dataset.video);
      const el = document.createElement(e.type);
      el.src = e.src + (e.type === 'iframe' && e.src.includes('youtube') ? '&playsinline=1' : '');
      if (e.type === 'iframe') { el.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media'; el.allowFullscreen = true; el.title = card.getAttribute('aria-label') || 'Vídeo'; }
      else { el.controls = true; el.autoplay = true; el.playsInline = true; }
      lb.classList.toggle('lightbox--vertical', card.hasAttribute('data-vertical'));
      lbFrame.appendChild(el);
      lb.showModal();
    });
  });

  // Vídeo de fundo do topo: celular baixa a versão menor; só aparece quando começa a rodar
  (function heroVideo(){
    const v = $('#hero-video');
    if (!v) return;
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calmo) return;                                   // fica só o fundo escuro
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    if (!v.getAttribute('src')) v.src = matchMedia('(max-width: 900px)').matches ? v.dataset.srcCelular : v.dataset.src;
    v.addEventListener('playing', () => v.classList.add('is-on'));
    if (!v.paused && v.readyState > 2) v.classList.add('is-on');   // já começou antes deste script
    // Pausa fora da tela, com a aba escondida e com qualquer janela aberta (vídeo, orçamento, FAQ):
    // assim o celular fica leve para animar a janela
    let visivel = true;
    const janelaAberta = () => !!document.querySelector('dialog[open]');
    const pode = () => visivel && !document.hidden && !janelaAberta();
    const tocar = () => { if (!pode()) return; const pr = v.play(); if (pr) pr.catch(() => {}); };
    const atualizar = () => pode() ? tocar() : v.pause();
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visivel = es[0].isIntersecting; atualizar(); }).observe($('.hero'));
    document.addEventListener('visibilitychange', atualizar);
    document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', atualizar));
    document.querySelectorAll('[data-video], [data-abre]').forEach(c => c.addEventListener('click', () => setTimeout(atualizar)));
    // Alguns navegadores (Safari em modo economia de bateria, Chrome com economia de dados)
    // barram o vídeo automático: tenta de novo quando carregar e no primeiro toque na tela
    v.addEventListener('canplay', tocar);
    const noToque = () => { if (v.paused) tocar(); };
    ['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, noToque, { passive: true }));
    v.addEventListener('playing', () => ['touchend', 'click', 'keydown'].forEach(ev => document.removeEventListener(ev, noToque)), { once: true });
    tocar();
  })();

  // Revelação na rolagem: cada bloco aparece com fade ao entrar na tela (descendo)
  // e some com fade quando sai por baixo (subindo). Sem JavaScript, tudo fica visível.
  (function revelar(){
    // roda mesmo com "Reduzir movimento" ligado (aí o CSS faz só o fade, sem deslizar)
    if (!('IntersectionObserver' in window)) return;
    const itens = document.querySelectorAll('main .sec-head, .player, .card, .work, .footer__faq, .footer__logo, .footer__channels, .footer__bar');
    const io = new IntersectionObserver(es => {
      // os que entram juntos aparecem em cascata, de cima para baixo
      es.filter(e => e.isIntersecting)
        .sort((a, b) => (a.boundingClientRect.top - b.boundingClientRect.top) || (a.boundingClientRect.left - b.boundingClientRect.left))
        .forEach((e, i) => { e.target.style.setProperty('--d', Math.min(i, 5) * 0.09 + 's'); e.target.classList.add('is-in'); });
      // só esconde o que saiu por BAIXO da tela; o que sai por cima continua visível
      es.filter(e => !e.isIntersecting && e.boundingClientRect.top > 0).forEach(e => e.target.classList.remove('is-in'));
    }, { rootMargin: '0px 0px -24px 0px' });
    itens.forEach(el => { el.classList.add('rv'); io.observe(el); });
  })();

  // Trabalhos: prévia rodando. No PC, ao passar o mouse; no celular, o card que passa pela faixa do meio
  // da tela ao rolar. Roda mesmo com "Reduzir movimento" ou economia de dados
  // (são clipes curtos, sem som). Se o navegador barrar (iPhone em economia de bateria), tenta de novo no próximo toque.
  (function workPreviews(){
    const cards = [...document.querySelectorAll('.work[data-preview]')];
    if (!cards.length) return;
    const noMeio = new Set(), mouse = new Set();
    const vid = card => {
      if (card._v) return card._v;
      const v = document.createElement('video');
      v.className = 'work__preview'; v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
      v.setAttribute('aria-hidden', 'true'); v.preload = 'auto';
      v.src = card.dataset.preview;
      v.addEventListener('playing', () => card.classList.add('is-live'));
      v.addEventListener('canplay', () => { if (querRodar(card) && v.paused) play(card); });
      card.querySelector('.work__frame').insertBefore(v, card.querySelector('.work__play'));
      return card._v = v;
    };
    const querRodar = card => (noMeio.has(card) || mouse.has(card)) && !document.hidden && !document.querySelector('dialog[open]');
    const play = card => { if (!querRodar(card)) return; const p = vid(card).play(); if (p) p.catch(() => {}); };
    const stop = card => { if (querRodar(card)) return; card.classList.remove('is-live'); if (card._v) card._v.pause(); };
    const pararTodos = () => cards.forEach(c => { c.classList.remove('is-live'); if (c._v) c._v.pause(); });

    const comMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!comMouse && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { noMeio.add(e.target); play(e.target); } else { noMeio.delete(e.target); stop(e.target); }
      }), { rootMargin: '-30% 0px -30% 0px' });
      cards.forEach(c => io.observe(c));
    }
    if (comMouse) {
      cards.forEach(c => {
        c.addEventListener('mouseenter', () => { mouse.add(c); play(c); });
        c.addEventListener('mouseleave', () => { mouse.delete(c); stop(c); });
      });
    }
    cards.forEach(c => c.addEventListener('click', () => { mouse.delete(c); pararTodos(); }));   // abriu o vídeo: para todas as prévias
    // iPhone em economia de bateria só deixa tocar depois de um toque: tenta de novo a cada toque/rolagem com o dedo
    const reTentar = () => cards.forEach(c => { if (querRodar(c) && (!c._v || c._v.paused)) play(c); });
    ['touchend', 'click'].forEach(ev => document.addEventListener(ev, reTentar, { passive: true }));
    document.addEventListener('visibilitychange', () => document.hidden ? pararTodos() : reTentar());
  })();

  // Janelas (orçamento e FAQ): todo link com data-abre="<id da janela>" abre a janela
  // (sem JavaScript, o link abre o WhatsApp direto)
  (function dialogs(){
    document.querySelectorAll('dialog.orc').forEach(dlg => {
      if (typeof dlg.showModal !== 'function') return;
      const form = dlg.querySelector('form'), note = dlg.querySelector('.form__note'), texto = note.textContent;
      const abrir = () => {
        note.textContent = texto;
        document.querySelectorAll('video').forEach(v => v.pause());   // libera o celular para animar a janela (o do topo volta ao fechar)
        dlg.showModal();
        if (matchMedia('(pointer: fine)').matches) form.nome.focus();   // no celular não abre o teclado sozinho
      };
      document.querySelectorAll('[data-abre="' + dlg.id + '"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); abrir(); }));
      // Fecha com animação: põe .fechando, espera a animação acabar e só então fecha de verdade
      const fechar = () => {
        if (!dlg.open || dlg.classList.contains('fechando')) return;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return dlg.close();
        dlg.classList.add('fechando');
        let feito = false;
        const aoAcabar = e => { if (e.target === dlg) fim(); };
        const fim = () => { if (feito) return; feito = true; dlg.removeEventListener('animationend', aoAcabar); dlg.classList.remove('fechando'); dlg.close(); };
        dlg.addEventListener('animationend', aoAcabar);
        setTimeout(fim, 350);   // garantia, caso a animação não dispare
      };
      dlg.querySelector('.orc__close').addEventListener('click', fechar);
      dlg.addEventListener('click', e => { if (e.target === dlg) fechar(); });   // clique fora fecha
      dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });     // tecla Esc também anima
    });
  })();

  // FAQ → dúvida pronta no WhatsApp
  $('#faq-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, note = $('#faq-note');
    if (!f.nome.value.trim()) { f.nome.focus(); note.textContent = 'Preencha seu nome para continuar.'; return; }
    if (!f.duvida.value.trim()) { f.duvida.focus(); note.textContent = 'Escreva sua dúvida para continuar.'; return; }
    const texto = `Olá, Branlim! Tenho uma dúvida.\n\nNome: ${f.nome.value.trim()}\n\n${f.duvida.value.trim()}`;
    window.open('https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    note.textContent = 'Abrindo o WhatsApp…';
  });

  // Máscara simples para o telefone
  $('#f-whats').addEventListener('input', e => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 11);
    e.target.value = d.length > 10 ? `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`
                   : d.length > 6  ? `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`
                   : d.length > 2  ? `(${d.slice(0,2)}) ${d.slice(2)}` : d;
  });

  // Formulário → mensagem pronta no WhatsApp (ou e-mail, se não houver número)
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, note = $('#form-note');
    if (!f.nome.value.trim()) { f.nome.focus(); note.textContent = 'Preencha seu nome para continuar.'; return; }
    const texto = `Olá, Branlim! Quero um orçamento.\n\n` +
      `Nome: ${f.nome.value.trim()}\n` +
      (f.whats.value ? `WhatsApp: ${f.whats.value}\n` : '') +
      `Tipo de projeto: ${f.tipo.value}\n` +
      (f.msg.value.trim() ? `\n${f.msg.value.trim()}` : '');
    if (CONFIG.whatsapp) {
      window.open('https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
      note.textContent = 'Abrindo o WhatsApp…';
    } else if (real(CONFIG.email)) {
      location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Pedido de orçamento — ' + f.tipo.value) + '&body=' + encodeURIComponent(texto);
    } else {
      note.textContent = 'Configure o WhatsApp ou o e-mail no CONFIG do site.';
    }
  });
})();
