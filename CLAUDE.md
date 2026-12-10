# CLAUDE.md — site da BRANLIM Films

Contexto para o Claude retomar o trabalho neste repositório sem precisar do histórico da conversa.

## Quem é o cliente e como falar com ele

- O dono é o Keven, da BRANLIM Films, produtora audiovisual em Estreito/MA.
- Ele chama o Claude de **"B. Corp"** ou **"B.C"**. Responda **em português do Brasil**, num tom leve e animado, e chame ele de "chefe" de vez em quando.
- Ele não é programador. Explique sem jargão, em passos curtos, e sempre mande o link do site no fim.
- Quando ele diz que não vê uma mudança, quase sempre é o cache do navegador. Confira no site ao vivo
  (Playwright num `newContext()` novo) e mande abrir em **aba anônima** ou com `?v=N` na URL.

## O site

- No ar em: **https://kevenbranlim.github.io/branlim-site/** (GitHub Pages, branch `main`, raiz).
- Link curto oficial: **https://branlim.s.gy/site** (testado em 12/11/2026: vai direto ao site no PC e no celular).
  Descartados: bit.ly/branlim (página do Bitly no meio) e shre.ink/branlim (no celular mostra página com anúncio e botão "Ir para o site").
  Para testar um encurtador, use Playwright com `devices['iPhone 13']` num contexto novo e espere ~10 s: o curl não mostra essas páginas.
- É um site estático, sem build: `index.html` + `assets/css/style.css` + `assets/js/main.js` + `assets/img/logo.svg` (e `logo.png`).
- `README.md` é a documentação técnica para programadores. Mantenha atualizado quando a estrutura mudar.
- Seções: hero (slogan + vídeo de fundo em loop), Showreel, Serviços ("O que eu filmo"), Trabalhos, Rodapé (com WhatsApp, e-mail e Instagram).
  **Processo e Contato foram removidos** a pedido do cliente (09/12/2026): a página termina em Trabalhos; o orçamento é só pela janela.

### Conteúdo atual (decisões do cliente)

- Slogan: **"Transformo sua história em algo que o tempo não apaga."** Aparece no `<h1>`, no rodapé e no `og:title`.
- Texto na **primeira pessoa** ("O que eu filmo", "eu respondo com uma proposta"). Não volte para "a gente".
- Contatos (bloco `CONFIG` em `main.js`, repetidos no HTML como fallback): cidade Estreito/MA,
  WhatsApp `5599991540347` / (99) 99154-0347, Instagram `branlimm`. O e-mail público está no `CONFIG`.
- **Janelas** usam `data-abre="<id>"`. **Orçamento** (09/12/2026): links com `data-abre="orcamento"` (menu, botão do topo, "Quero o meu aqui" e, desde 10/12/2026, o bloco "Vamos filmar a sua história?" no rodapé, `.footer__faq.footer__orc`, logo acima das Dúvidas) abrem o `<dialog id="orcamento">`,
  onde mora o `<form id="form">`. O `href` desses links é o wa.me (funciona sem JavaScript). No celular a janela abre como gaveta de baixo.
- **Animação das janelas** (09/12/2026): abre com `orc-in` (celular: `orc-up`), fundo em fade e conteúdo em cascata; começa após ~0,05 s (`both`) e o `abrir()` pausa todos os vídeos antes do `showModal()`: no Safari do iPhone, sem isso, a do Orçamento (aberta em cima do vídeo do topo) "pulava" sem animar. Fecha pela função `fechar()` do `main.js`
  (classe `.fechando`, depois `close()`). No celular o fundo não tem desfoque (pesava e travava a animação). O ✕ tem `z-index:2` (sem isso o título animado cobre o botão).
- **Fade na rolagem** (09/12/2026, pedido do cliente): blocos entram com fade ao descer e saem com fade ao subir (função `revelar` no `main.js`, classes `.rv`/`.is-in`).
- **Dúvidas / FAQ** (10/12/2026): o botão e a janela de FAQ foram **tirados**. No lugar, logo abaixo do bloco de orçamento do rodapé,
  fica a seção `<section class="faq" id="duvidas">`: título "Tem dúvida? Aqui estão as respostas." à esquerda e 6 perguntas em acordeão
  (`<details class="faq__item" name="faq">`, abre uma por vez, "+" vira "−") à direita; no celular (≤900px) fica uma coluna só.
  O cliente pediu para o Claude escrever as respostas (para passar confiança). Elas **não citam preço nem prazo exato** ("vem na proposta").
  A pergunta "Você atende em outras cidades e estados?" (nome escolhido pelo cliente) responde só que ele atende em toda e qualquer região, outras cidades e estados (10/12/2026, pedido do cliente: **sem citar Estreito/MA** nem deslocamento).
- **Topo**: só slogan e botões (a linha "Produtora audiovisual · Estreito/MA" foi tirada em 09/12/2026, para ficar clean).
  No celular, texto e botões centralizados (botões empilhados com a mesma largura).
- O formulário não tem backend: abre o WhatsApp com a mensagem "Olá, Branlim! Quero um orçamento." e os dados preenchidos.
- A logo é o SVG vetorizado do PNG enviado pelo cliente (BRANLIM FILMS ™, horizontal, sombra cinza no "A").
- Showreel: YouTube `AU0lhWTPHEs` (`CONFIG.showreel`), capa `maxresdefault.jpg` em `.player__cover` no `index.html`.
- Duração do showreel: `CONFIG.duracao = "00:41"` (vazio = escondida).
- **Pendente:** o cliente pode querer domínio próprio no futuro (registro.br; branlimfilms.com.br e branlim.com.br estavam livres em 12/11/2026).

- Vídeo de fundo do hero (09/12/2026, referência viniwedding63.netlify.app): montagem feita pelo cliente (37 s, sem som, em loop),
  hospedada no próprio repositório: `assets/video/headline-1080.mp4` (PC, ~14 MB) e `headline-720.mp4` (celular ≤900px, ~7,5 MB). Em 09/12/2026 testamos um de 540p (3,7 MB) e o cliente pediu para voltar ao de 720p.
  Caminhos em `data-src` / `data-src-celular` do `<video id="hero-video">` no `index.html` (um script inline ali já começa o download). **Sem foto de capa** (o cliente não quer imagem parada): fundo escuro até o vídeo rodar.
  Original de 380 MB comprimido com ffmpeg: `-an -c:v libx264 -preset slow -crf 26 -maxrate 3500k -bufsize 7000k -g 48 -dn -write_tmcd 0 -movflags +faststart`
  (o `-dn -write_tmcd 0` tira a trilha de timecode do original; em 09/12/2026 ela estava nos arquivos e o vídeo não rodava no navegador de alguns celulares).
  O JS tenta tocar de novo no `canplay` e no primeiro toque (Safari em economia de bateria barra o autoplay) e pausa o vídeo com qualquer `<dialog>` aberto.
  (720p: `-vf scale=1280:720 -crf 26 -maxrate 2000k`). Se ele mandar um vídeo novo, repita e mantenha cada arquivo bem abaixo de 100 MB (limite do GitHub).

- **Degradês entre seções** (09/12/2026): só dois, `<div class="fade fade--preto-papel">` (topo → Showreel) e `fade--papel-preto` (Serviços → Trabalhos).
  São imagens `assets/img/fade-*.png` (96×1024, esticadas na altura; 260px, 170px no celular), geradas em Python com OKLab + smootherstep
  + pontilhado triangular de ±1 tom (média zero). O cliente reclamou duas vezes de faixas: **não volte para `linear-gradient` em CSS nem para grão por cima**
  (o grão clareava o preto e marcava linha). Se mudar uma cor, gere as imagens de novo. O topo termina no #070809 exato.
- **Prévia nos Trabalhos** (09/12/2026): cada `.work` tem `data-preview="assets/video/previa/<nome>.mp4"` (3–8 s, sem som, ~100–600 KB).
  PC: roda **só** ao passar o mouse (pedido do cliente em 09/12/2026). Celular: roda o card que passa pela faixa do meio da tela ao rolar (IntersectionObserver, rootMargin -30%).
  **Roda mesmo com "Reduzir movimento" ou economia de dados** (o cliente não via as prévias nem o fade por isso; o fade da rolagem também ignora essa opção, só sem deslizar).
  Se o navegador barrar (iPhone em economia de bateria), tenta de novo a cada toque. Ao abrir um vídeo, todas as prévias param.
  Os clipes foram recortados da montagem do topo (verticais = painel esquerdo das telas divididas, `crop=608:1080:8:0`).
  Trabalho novo sem trecho na montagem: peça ao cliente um clipe curto ou deixe sem `data-preview` (o card funciona igual).

### Trabalhos (6 cards, todos reais)

| Código | Título | Categoria | Vídeo |
|---|---|---|---|
| BRL_01 | Jhenyfer Morais — Fashion Film | Redes | YouTube `P6vm5vVWFes` |
| BRL_02 | Projeto Autoral — Anúncio | Publicidade | Vimeo `1243435368` (vertical) |
| BRL_03 | Whannatha e Sebastião Dório — Casamento | Eventos | YouTube `CCgz_bMiD_o` |
| BRL_04 | Pedro e Thalia — Casamento | Eventos | YouTube `VbJ_9yU472k` |
| BRL_05 | Ricks — Apresentação de marca | Publicidade | Vimeo `1243567327` (vertical) |
| BRL_06 | Eduarda Machado — Aniversário | Eventos | YouTube `McqRgQWICBQ` |

- Os códigos BRL_0X estão **escondidos** por CSS (`.work__tag--tl{display:none}`), a pedido do cliente. A etiqueta "9:16" continua visível.
- O card da Dra. Sabrina Sampaio foi **apagado** a pedido do cliente. Não recoloque sem ele pedir.
- Categorias usadas: Redes, Publicidade, Eventos, Institucional.

## Como adicionar ou trocar um trabalho

O cliente manda: link, cliente, projeto e categoria. Título do card = `Cliente — Projeto`.

1. **Cheque o vídeo antes de montar:**
   - YouTube: `https://www.youtube.com/oembed?url=<link>&format=json` dá título e formato (largura > altura = horizontal).
     O status na página `watch` deve ser `LOGIN_REQUIRED` (normal, é o bloqueio anti-robô).
     `UNPLAYABLE` / "Vídeo indisponível" quer dizer vídeo barrado (geralmente direitos autorais da música).
     Nesse caso, sugira subir no Vimeo.
   - Vimeo: `https://vimeo.com/api/oembed.json?url=https://vimeo.com/<ID>` dá formato e `thumbnail_url`.
     Do código de incorporação que o cliente cola, use só o ID numérico.
2. **Capa:**
   - YouTube: `https://i.ytimg.com/vi/<ID>/maxresdefault.jpg`. Se der 404, use `sddefault.jpg` (o card 16:9 corta as faixas pretas).
     Vídeo recém-enviado pode ter só `frame0.jpg` até o YouTube processar.
   - Shorts: a `maxresdefault` já vem com o vídeo no centro e as laterais desfocadas. Use direto num `.work__frame` normal.
   - Vimeo vertical: use `.work__frame work__frame--vertical` com duas imagens (`.work__bg` desfocada + `.work__fg`)
     e o `thumbnail_url` trocando o sufixo para `-d_640`.
   - Olhe a capa (Read na imagem) antes de publicar. Se ela passar uma impressão ruim, avise o cliente.
3. **Card:** copie um card existente do mesmo tipo em `index.html`.
   - Atributos do `<a>`: `href` (link público), `data-video` (YouTube: link normal; Vimeo: `https://player.vimeo.com/video/<ID>`),
     `target="_blank" rel="noopener"` e `aria-label="Assistir: <título>"`.
   - Vídeo vertical: acrescente `data-vertical` no `<a>` e o `<span class="work__tag work__tag--br">9:16</span>`.
   - Ao trocar um card por outro, substitua a linha inteira e confira a lista de títulos depois.
     Cuidado com comentários que citam "BRL_0X": não edite o comentário por engano.
4. A janela de vídeo (`<dialog id="lightbox">`) já trata YouTube, Vimeo e `.mp4` (função `embedUrl` em `main.js`).

## Teste antes de publicar

- Sirva localmente com `python3 -m http.server 8766 --directory /home/user/branlim-site` e teste com Playwright (Chromium já instalado).
  - Teste em 1440×900 e em 390×844.
  - Confira: lista de títulos, `naturalWidth` da capa, abertura do lightbox com `src` certo, `document.body.scrollWidth` sem rolagem lateral e nenhum `pageerror`.
  - Escreva o teste num arquivo `.js` no scratchpad, não em `node -e` com aspas aninhadas.
- O YouTube e o Vimeo **bloqueiam o servidor do Claude** ("Video unavailable" / "couldn't verify the security of your connection").
  Isso não indica problema no vídeo. Peça ao cliente para testar no celular e diga isso com clareza.

## Publicar

- O `git config` não tem usuário. Use o mesmo autor dos commits existentes: `git log -1 --format='%an <%ae>'`.
- Mensagens de commit em português.
- Depois de `git push origin main`, espere o Pages: repita `curl` em `https://kevenbranlim.github.io/branlim-site/?v=$RANDOM`
  a cada 15 s até o texto novo aparecer (normalmente 30–75 s).
- Ao mudar CSS ou JS, **aumente o `?v=AAAAMMDDNN`** das duas linhas no `index.html` (cache-busting).
- O Claude não consegue mexer nas configurações do GitHub Pages pela API (403). Se precisar, guie o cliente.
- `*.zip` está no `.gitignore`. Os pacotes de entrega (`git archive --format=zip --prefix=branlim-site/ -o branlim-site-codigo.zip HEAD`) não vão para o repositório.

## Visual (não quebrar)

- Paleta **mesclada** (09/12/2026): Navy #16324B + Butter #F3EDDD + Crispy Ivory #E4DBCA + Authentic Black #070809.
  Em `:root`: `--preto #070809`, `--preto-2 #0C1620`, `--noite #16324B`, `--noite-2 #11293F`, `--royal #2C5A82`,
  `--ceu`/`--areia #E4DBCA`, `--gelo`/`--papel #F3EDDD`, `--papel-2 #FBF8F0`.
  Seções: hero, Trabalhos e rodapé em preto; Showreel e Serviços em Butter. Navy no cartão escuro, no botão do formulário e no brilho do topo.
- Botão principal: Butter com texto Navy (no formulário, invertido: Navy com texto Butter).
- Fonte: **só Poppins**, pesos 200 a 800, **hospedada no próprio site** em `assets/fonts` desde 09/12/2026, para carregar mais rápido (sem Google Fonts; `--sans` e `--mono` apontam para ela; rótulos em maiúsculas espaçadas, peso 500).
- Título do hero: `<em>` fino (200, em bloco) + parte final em 800. `clamp(2.3rem,5.6vw,5.4rem)`, `max-width:17ch`;
  no celular `clamp(1.9rem,8.6vw,2.6rem)`. Fica em 3 linhas no desktop e no celular. Se o slogan mudar, ajuste e confira por screenshot.
  O título do Contato usa o mesmo truque (`<em>Vamos filmar</em>`).
- Breakpoint de celular: 640px (no menu ficam só a logo e o botão "Orçamento").
