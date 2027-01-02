# Azzurro — Landing page

Página estática (HTML, CSS e JavaScript), sem etapa de build. Publicado pelo GitHub Pages, a partir da raiz (`/`) da branch escolhida em Settings → Pages. Cada envio para essa branch atualiza o site.

Para ver localmente:

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Estrutura

- `index.html`: conteúdo da página
- `politica-de-privacidade/`: política de privacidade (texto preliminar do site atual, pendente de validação)
- `assets/css/style.css`: estilos; as cores da marca ficam no início do arquivo
- `assets/js/main.js`: animações, parallax e interações
- `assets/img/`: favicon e imagem de compartilhamento (`og.jpg`)
- `assets/js/linhas.js`: linhas de luz animadas (azul, branco e roxo)
- `assets/fonts/`: Newsreader e Inter (licença OFL)
- `assets/vendor/`: GSAP, ScrollTrigger e Lenis

O link do WhatsApp aparece em `index.html` e na política de privacidade. Para trocar, busque por `wa.me`.
