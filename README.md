# BRANLIM Films — site

Landing page da BRANLIM Films, produtora audiovisual em Estreito/MA.
*Transformo sua história em algo que o tempo não apaga.*

Site estático: HTML + CSS + JavaScript puro. Fonte Poppins (200–800, hospedada em `assets/fonts`). Sem framework, sem build, sem dependências.

## Estrutura

```
.
├── index.html              # Marcação de todas as seções
├── assets/
│   ├── css/style.css       # Estilos (variáveis de cor em :root)
│   ├── js/main.js          # CONFIG + comportamentos
│   ├── img/                # logo.svg (logo.png: versão transparente) e fade-*.png (degradês com pontilhado)
│   └── video/              # Vídeo de fundo do hero (1080p e 720p) e previa/ (clipes dos cards), H.264 sem áudio
├── .nojekyll               # Desliga o Jekyll no GitHub Pages
└── README.md
```

## Rodar localmente

Qualquer servidor estático serve:

```bash
python3 -m http.server 8000
# ou
npx serve .
```

Depois abra http://localhost:8000. Também funciona abrindo o `index.html` direto no navegador.

## Deploy

Envie a pasta inteira para a raiz do host (ex.: `public_html/`), mantendo a estrutura de `assets/`.
No GitHub Pages está publicado a partir da branch `main`, pasta `/ (root)`.

## Cache

O `index.html` carrega `style.css` e `main.js` com `?v=AAAAMMDDNN`.
Ao alterar CSS ou JS, aumente esse número nas duas linhas para que os
visitantes recebam a versão nova na hora, sem ficar com a antiga guardada.

## Configuração (`assets/js/main.js`)

| Chave           | Uso                                                                 |
|-----------------|---------------------------------------------------------------------|
| `cidade`        | Cidade (hoje não aparece na página; o eyebrow do hero foi removido)  |
| `duracao`       | Duração no cabeçalho do showreel; vazio esconde (ex.: `"01:30"`)    |
| `whatsapp`      | Número só com dígitos (DDI+DDD), usado em `wa.me`                   |
| `whatsappTexto` | Número formatado exibido na página                                  |
| `email`         | `mailto:` e fallback do formulário                                  |
| `instagram`     | Usuário sem `@`                                                     |
| `showreel`      | URL do YouTube, Vimeo ou `.mp4`; vazio mostra "Showreel em breve"   |
| `corDestaque`   | Sobrescreve a variável CSS `--accent`                               |

Elementos com `data-cfg="chave"` recebem o valor correspondente do `CONFIG`.
Os mesmos valores também estão escritos no HTML como fallback sem JavaScript.

## Comportamentos (`main.js`)

- **Janelas** (`dialogs`): cada `<dialog class="orc">` abre pelos links com `data-abre="<id>"` (só `orcamento`).
  O `href` desses links aponta para o WhatsApp, então sem JavaScript (ou sem suporte a `<dialog>`) o link abre o WhatsApp direto.
  `#form` (orçamento) monta a mensagem e abre `wa.me`.
- **Dúvidas** (`section.faq#duvidas`, no rodapé): acordeão em HTML puro (`<details name="faq">`, um aberto por vez), sem JavaScript.
  A altura anima com `::details-content` + `interpolate-size` onde o navegador suporta; nos outros, abre na hora.
- **Prévia dos trabalhos** (`workPreviews`): cards com `data-preview` ganham um `<video class="work__preview">` mudo em loop.
  Com mouse (`hover: hover` e `pointer: fine`), toca só no `mouseenter`; no toque, toca o card na faixa central da tela (IntersectionObserver, `rootMargin -30%`).
  Classe `.is-live` faz o fade. Ignora `prefers-reduced-motion` e `saveData` (pedido do cliente), tenta de novo a cada toque
  (iPhone em economia de bateria) e para tudo ao clicar num card ou com qualquer `<dialog>` aberto.
- **Revelação na rolagem** (`revelar`): títulos de seção, showreel, cards, trabalhos e blocos do rodapé ganham `.rv`; um IntersectionObserver
  põe `.is-in` ao entrar (cascata via `--d`) e tira quando o bloco sai por baixo (fade out ao subir). Usa `translate`, não `transform`.
  Com `prefers-reduced-motion`, continua ativo, mas só com fade (sem deslizar).
- **Vídeo de fundo do hero**: os caminhos ficam em `data-src` (PC) e `data-src-celular` (≤900px, `headline-720.mp4`) no `<video id="hero-video">`.
  Um `<script>` inline logo abaixo já define o `src` (o download começa sem esperar CSS e fontes). Em `main.js`, `heroVideo`
  só mostra o vídeo (fade) no evento `playing`, pausa fora da tela, com a aba oculta e com qualquer `<dialog>` aberto,
  e tenta tocar de novo no `canplay` e no primeiro toque (Safari em economia de bateria barra o autoplay).
  Com `prefers-reduced-motion`, não carrega o vídeo.

- **Timecode REC** no hero, a 24 fps (desligado com `prefers-reduced-motion`).
- **Showreel**: capa = `img.player__cover` no HTML (miniatura do YouTube); converte links do YouTube/Vimeo em `iframe` embed, ou cria `<video>` para arquivos.
- **Máscara de telefone** no campo WhatsApp: `(00) 00000-0000`.
- **Formulário**: sem backend. Monta uma mensagem e abre `wa.me/<número>?text=...`;
  sem número configurado, cai para `mailto:`. Para receber num backend
  (Formspree, Netlify Forms etc.), substitua o handler de `submit`.

## Design

- **Cores** (`:root` em `style.css`, paleta mesclada): `--preto #070809` (Authentic Black), `--noite #16324B` (Navy),
  `--royal #2C5A82`, `--ceu`/`--areia #E4DBCA` (Crispy Ivory), `--gelo`/`--papel #F3EDDD` (Butter), `--papel-2 #FBF8F0`.
- **Fonte**: Poppins, pesos 200–800, arquivos `.woff2` (só latim) em `assets/fonts` com `@font-face` no topo do `style.css`; 200, 500 e 800 têm `preload` no `<head>`. Peso novo: baixe o `.woff2` latin do Google Fonts e acrescente um `@font-face`. `--mono` também aponta para ela (rótulos em maiúsculas espaçadas).
- **Layout**: responsivo com `clamp()`, grid `auto-fit` e `flex-wrap`; breakpoint em 640px.

## Pendências de conteúdo

- Nenhuma. Opcional: domínio próprio (registro.br) no lugar de `kevenbranlim.github.io/branlim-site`.
