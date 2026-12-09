# BRANLIM Films — site

Landing page da BRANLIM Films, produtora audiovisual em Estreito/MA.
*Transformo sua história em algo que o tempo não apaga.*

Site estático: HTML + CSS + JavaScript puro. Fonte Poppins (100–900, Google Fonts). Sem framework, sem build, sem dependências.

## Estrutura

```
.
├── index.html              # Marcação de todas as seções
├── assets/
│   ├── css/style.css       # Estilos (variáveis de cor em :root)
│   ├── js/main.js          # CONFIG + comportamentos
│   └── img/logo.svg        # Logo vetorial (logo.png: versão transparente)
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
| `cidade`        | Texto do eyebrow do hero                                            |
| `duracao`       | Duração no cabeçalho do showreel; vazio esconde (ex.: `"01:30"`)    |
| `whatsapp`      | Número só com dígitos (DDI+DDD), usado em `wa.me`                   |
| `whatsappTexto` | Número formatado exibido na página                                  |
| `email`         | `mailto:` e fallback do formulário                                  |
| `instagram`     | Usuário sem `@`                                                     |
| `showreel`      | URL do YouTube, Vimeo ou `.mp4`; vazio mostra "Showreel em breve"   |
| `corDestaque`   | Sobrescreve a variável CSS `--accent`                               |
| `previa`        | Trechos no fundo do hero: `{ video, inicio }` (link YouTube igual ao `data-video` de um card, ou `.mp4`; `inicio` em segundos) |
| `previaSegundos`| Duração de cada trecho do hero (padrão 8)                           |

Elementos com `data-cfg="chave"` recebem o valor correspondente do `CONFIG`.
Os mesmos valores também estão escritos no HTML como fallback sem JavaScript.

## Comportamentos (`main.js`)

- **Prévia no hero** (`heroPreview`): sem foto de capa (pedido do cliente): fundo azul e um único `YT.Player` mudo
  (`youtube-nocookie`, `controls=0`) em `.hero__clip`, que troca de vídeo com `loadVideoById` a cada `previaSegundos`.
  O vídeo só aparece (fade) depois do estado `PLAYING`; se o YouTube falhar, fica o fundo azul. Pausa fora da tela,
  com a aba oculta e com o lightbox aberto. Com `prefers-reduced-motion` ou economia de dados, só o fundo azul.
  O botão `#hero-now` abre o card correspondente no lightbox.

- **Timecode REC** no hero, a 24 fps (desligado com `prefers-reduced-motion`).
- **Showreel**: capa = `img.player__cover` no HTML (miniatura do YouTube); converte links do YouTube/Vimeo em `iframe` embed, ou cria `<video>` para arquivos.
- **Máscara de telefone** no campo WhatsApp: `(00) 00000-0000`.
- **Formulário**: sem backend. Monta uma mensagem e abre `wa.me/<número>?text=...`;
  sem número configurado, cai para `mailto:`. Para receber num backend
  (Formspree, Netlify Forms etc.), substitua o handler de `submit`.

## Design

- **Cores** (`:root` em `style.css`, paleta Navy + Butter): `--noite #16324B` (Navy), `--noite-2 #11293F`, `--royal #2C5A82`,
  `--ceu #E6D3A3`, `--gelo`/`--papel #F3EDDD` (Butter), `--papel-2 #FBF8F0`, `--areia #EBE2CA` (fundo do Contato).
- **Fontes**: Outfit (300/400/700) e IBM Plex Mono (400/500), via Google Fonts.
- **Layout**: responsivo com `clamp()`, grid `auto-fit` e `flex-wrap`; breakpoint em 640px.

## Pendências de conteúdo

- Nenhuma. Opcional: domínio próprio (registro.br) no lugar de `kevenbranlim.github.io/branlim-site`.
