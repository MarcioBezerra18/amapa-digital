# AMAPA DIGITAL

Site estático do catálogo de skills para jornalismo, com geração em Node.js.

## Executar localmente

```bash
npm ci
npm run build
npm run dev
```

O build gera os arquivos públicos em `public/`. Para gerar a versão de produção:

```bash
npm run build:production
```

Além da home principal (`/`), o build gera duas opções visuais para comparação: `/home2/` e `/home3/`.

## Estrutura

- `build.mjs`: gera as páginas, assets e metadados do site.
- `site-assets/`: fontes, imagens e arquivos-fonte usados pelo build.
- `public/`: saída estática pronta para publicação.
- `scripts/`: verificações auxiliares.
