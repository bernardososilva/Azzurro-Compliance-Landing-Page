# Azzurro — Landing page

Página estática (HTML, CSS e JavaScript), sem etapa de build. Publicação pelo GitHub Pages: Settings → Pages → Deploy from a branch, pasta `/ (root)`. Cada envio para a branch escolhida atualiza o site.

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
- `assets/img/`: cenário 3D original, favicon e imagem de compartilhamento (`og.jpg`)
- `assets/fonts/`: Newsreader e Inter (licença OFL)
- `assets/vendor/`: GSAP, ScrollTrigger e Lenis

O link do WhatsApp aparece em `index.html` e na política de privacidade. Para trocar, busque por `wa.me`.
