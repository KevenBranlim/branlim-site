/* ===================== CONFIGURAÇÃO — edite aqui ===================== */
const CONFIG = {
  cidade:        "Estreito/MA",
  duracao:       "00:41",                 // ex.: "01:30" (vazio = não aparece)
  whatsapp:      "5599991540347",         // só números, com DDI+DDD
  whatsappTexto: "(99) 99154-0347",     // como o número aparece na página
  email:         "kevenbranlim@hotmail.com",
  instagram:     "branlimm",        // sem o @
  showreel:      "https://youtu.be/AU0lhWTPHEs",  // link do YouTube, Vimeo ou arquivo .mp4
  corDestaque:   "#2C5A82",               // #2C5A82 · #16324B · #E6D3A3

  // Prévia no fundo do topo: trechos que rodam um atrás do outro, sem som.
  // video = mesmo link do card em Trabalhos (YouTube horizontal) ou um arquivo .mp4
  // inicio = segundo do vídeo onde o trecho começa
  previa: [
    { video: "https://youtu.be/VbJ_9yU472k", inicio: 20 },   // Pedro e Thalia
    { video: "https://youtu.be/P6vm5vVWFes", inicio: 10 },   // Jhenyfer Morais
    { video: "https://youtu.be/CCgz_bMiD_o", inicio: 20 },   // Whannatha e Sebastião
    { video: "https://youtu.be/McqRgQWICBQ", inicio: 10 }    // Eduarda Machado
  ],
  previaSegundos: 8                        // quanto tempo cada trecho fica na tela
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

  // Prévia no topo: capas trocando + vídeo sem som por cima
  (function heroPreview(){
    const bg = $('#hero-bg'), now = $('#hero-now'), nowT = $('#hero-now-t');
    const ytId = u => (u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/) || [])[1];
    const slides = (CONFIG.previa || []).map(it => {
      const card = document.querySelector('.work[data-video="' + it.video + '"]');
      const id = ytId(it.video), img = card && card.querySelector('.work__frame img');
      return { ...it, id, card,
        titulo: card ? card.querySelector('.work__title').textContent : '',
        capa: id ? 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg' : (img ? img.src : '') };
    }).filter(sl => sl.id || /\.mp4(\?|$)/i.test(sl.video));
    if (!slides.length) return;

    // Capas (sempre aparecem; o vídeo entra por cima quando carregar)
    bg.innerHTML = '';
    const shots = slides.map(sl => {
      const im = document.createElement('img');
      im.className = 'hero__shot'; im.alt = ''; im.src = sl.capa;
      const reserva = () => { if (sl.id && !im.src.includes('sddefault')) im.src = 'https://i.ytimg.com/vi/' + sl.id + '/sddefault.jpg'; };
      im.onerror = reserva;
      im.onload = () => { if (im.naturalWidth <= 120) reserva(); };   // sem capa HD, o YouTube manda uma imagem cinza pequena
      bg.appendChild(im); return im;
    });
    const clip = document.createElement('div'); clip.className = 'hero__clip'; bg.appendChild(clip);

    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const economia = navigator.connection && navigator.connection.saveData;
    const comVideo = !calmo && !economia;
    let i = -1, timer = null, rodando = true, yt = null, ytPronto = false, mp4 = null;

    function mostrar(n){
      i = (n + slides.length) % slides.length;
      const sl = slides[i];
      shots.forEach((im, k) => im.classList.toggle('is-on', k === i));
      if (sl.card) { nowT.textContent = sl.titulo; now.hidden = false; }
      else now.hidden = true;
      clip.classList.remove('is-on');
      if (comVideo) setTimeout(() => tocar(sl), 500);   // espera o vídeo anterior sumir
      agendar();
    }
    function agendar(){
      clearTimeout(timer);
      if (rodando && slides.length > 1 && !calmo) timer = setTimeout(() => mostrar(i + 1), (CONFIG.previaSegundos || 8) * 1000);
    }
    function tocar(sl){
      if (slides[i] !== sl || !rodando) return;
      if (sl.id) {
        if (mp4) mp4.hidden = true;
        if (yt && ytPronto) { yt.getIframe().hidden = false; yt.loadVideoById({ videoId: sl.id, startSeconds: sl.inicio || 0 }); }
        else if (!yt) carregarYT(sl);
      } else {
        if (yt && ytPronto) { yt.pauseVideo(); yt.getIframe().hidden = true; }
        if (!mp4) {
          mp4 = document.createElement('video');
          mp4.muted = true; mp4.playsInline = true; mp4.setAttribute('playsinline', ''); mp4.preload = 'auto';
          mp4.addEventListener('playing', () => clip.classList.add('is-on'));
          mp4.addEventListener('ended', () => mostrar(i + 1));
          clip.appendChild(mp4);
        }
        mp4.hidden = false; mp4.src = sl.video + '#t=' + (sl.inicio || 0);
        mp4.play().catch(() => {});
      }
    }
    function carregarYT(sl){
      const div = document.createElement('div'); clip.appendChild(div);
      const criar = () => {
        yt = new YT.Player(div, {
          videoId: sl.id, host: 'https://www.youtube-nocookie.com',
          playerVars: { autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0, disablekb: 1, fs: 0, iv_load_policy: 3, start: sl.inicio || 0, origin: location.origin },
          events: {
            onReady: e => { ytPronto = true; e.target.mute(); e.target.getIframe().tabIndex = -1; if (rodando) e.target.playVideo(); else e.target.pauseVideo(); },
            onStateChange: e => {
              if (e.data === YT.PlayerState.PLAYING && slides[i].id) setTimeout(() => clip.classList.add('is-on'), 350);
              if (e.data === YT.PlayerState.ENDED) mostrar(i + 1);
            }
          }
        });
      };
      if (window.YT && YT.Player) return criar();
      const antes = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (antes) antes(); criar(); };
      const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
      document.head.appendChild(sc);
    }
    function pausar(){
      rodando = false; clearTimeout(timer);
      if (yt && ytPronto) yt.pauseVideo();
      if (mp4) mp4.pause();
    }
    function retomar(){
      if (rodando) return;
      rodando = true;
      if (comVideo) {
        if (slides[i].id) { if (yt && ytPronto) yt.playVideo(); else if (!yt) tocar(slides[i]); }
        else if (mp4) mp4.play().catch(() => {});
      }
      agendar();
    }

    // Só roda enquanto o topo está na tela, a aba está aberta e nenhum vídeo está aberto na janela
    let visivel = true;
    const atualizar = () => (visivel && !document.hidden && !lb.open) ? retomar() : pausar();
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visivel = es[0].isIntersecting; atualizar(); }).observe($('.hero'));
    document.addEventListener('visibilitychange', atualizar);
    lb.addEventListener('close', atualizar);
    document.querySelectorAll('[data-video]').forEach(c => c.addEventListener('click', () => setTimeout(atualizar)));

    // Botão "Prévia: …" abre o trabalho inteiro na janela de vídeo
    now.addEventListener('click', () => { const c = slides[i].card; if (c) c.click(); });

    mostrar(0);
  })();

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
