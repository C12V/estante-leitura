# Estante de Leitura

Aplicativo web estatico em portugues para acompanhar leituras, meta anual, estante visual em SVG, mapa de calor anual e caderno de citacoes com persistencia no `localStorage`.

## Funcionalidades

- Abas Lendo, Quero Ler e Lidos com biblioteca inicial de exemplo.
- Meta anual configuravel com barra de progresso.
- Atualizacao da pagina atual com calculo de percentual concluido, media de paginas por dia e previsao de termino.
- Estante visual em SVG colorido e mapa de calor anual dos dias com leitura.
- Caderno pesquisavel de citacoes e notas com exportacao em Markdown (`.md`) e backup JSON com validacao de tamanho (1 MB) e estrutura.

## Execucao local

Abra `index.html` no navegador ou sirva a pasta localmente:

```bash
python3 -m http.server 8000
```

## Publicacao na Vercel e GitHub Pages

Nao exige build nem dependencias externas. Na Vercel, importe o repositorio como site estatico: os headers de seguranca (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP e CORP) ja estao definidos em `vercel.json`. No GitHub Pages, publique a branch principal na raiz.

## Verificacao

```bash
python3 tests/verify.py
```

## Licenca

MIT - 2026 Carlos.
