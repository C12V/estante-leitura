# Estante de Leitura

Aplicativo web estático em portugues para acompanhar leituras, meta anual, estante visual em SVG, mapa de calor anual e caderno de citações com persistencia no `localStorage`.

## Funcionalidades

- Abas Lendo, Quero Ler e Lidos com biblioteca inicial de exemplo.
- Meta anual configurável com barra de progresso.
- Atualizacao da página atual com cálculo de percentual concluido, media de páginas por dia e previsao de termino.
- Estante visual em SVG colorido e mapa de calor anual dos dias com leitura.
- Caderno pesquisavel de citações e notas com exportação em Markdown (`.md`) e backup JSON com validação de tamanho (1 MB) e estrutura.

## Execução local

Abra `index.html` no navegador ou sirva a pasta localmente:

```bash
python3 -m http.server 8000
```

## Publicacao na Vercel e GitHub Pages

Não exige build nem dependências externas. Na Vercel, importe o repositório como site estático: os headers de seguranca (CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP e CORP) já estao definidos em `vercel.json`. No GitHub Pages, publique a branch principal na raiz.

## Verificação

```bash
python3 tests/verify.py
```

## Licença

MIT - 2026 Carlos.
