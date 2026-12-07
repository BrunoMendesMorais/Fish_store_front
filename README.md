# Fish Store

Aplicação de loja feita em Angular standalone com roteamento do cliente e do painel administrativo.

## Rodar localmente

```bash
npm install
npm start
```

Abra `http://localhost:4200/`. Para gerar o build de produção:

```bash
npm run build
```

## Rotas principais

- `/` início
- `/products` catálogo e `/products/:id` produto
- `/cart` carrinho
- `/checkout/address`, `/checkout/payment` e `/checkout/confirmation`
- `/account/orders`, `/account/orders/:id` e `/account/profile`
- `/login` e `/register`
- `/admin`, `/admin/products`, `/admin/products/new`, `/admin/orders` e `/admin/orders/:id`

## Organização

- `src/app/pages`: páginas de cliente, checkout e administração
- `src/app/shared`: header, footer, cartão de produto, resumo e estado compartilhado do carrinho
- `src/app/app.routes.ts`: configuração das rotas Angular
- `src/styles.css`: estilos globais e tokens de interface

O projeto ainda usa conteúdo de demonstração. A conexão com a API e as operações persistentes do carrinho ficam para integração posterior.
