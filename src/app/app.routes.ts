import { Routes } from '@angular/router';

// Layouts
import { AdmLayout } from './core/adm-layout/adm-layout';
import { ClienteLayout } from './core/cliente-layout/cliente-layout';

// Guards
import { administradorGuard, authGuard, visitanteGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  // Autenticação (tela cheia sem header/footer)
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
    canActivate: [visitanteGuard],
    title: 'Fish Store — Entrar',
  },
  {
    path: 'cadastro',
    loadComponent: () =>
      import('./features/usuario/cadastro-usuario/cadastro-usuario').then((m) => m.CadastroUsuario),
    canActivate: [visitanteGuard],
    title: 'Fish Store — Cadastrar',
  },

  // Área Pública e do Cliente
  {
    path: '',
    component: ClienteLayout,
    children: [
      // Vitrine pública (visitantes, clientes e admins podem navegar)
      {
        path: '',
        loadComponent: () => import('./features/home/home').then((m) => m.Home),
        title: 'Fish Store — Vitrine',
      },
      {
        path: 'produtos',
        loadComponent: () =>
          import('./features/produtos/lista-produtos/lista-produtos').then((m) => m.ListaProdutos),
        title: 'Fish Store — Produtos',
      },
      { path: 'produtos/novo', redirectTo: '/adm/produtos/novo', pathMatch: 'full' },
      { path: 'produtos/:id/editar', redirectTo: '/adm/produtos/:id/editar', pathMatch: 'full' },
      {
        path: 'produtos/:id',
        loadComponent: () =>
          import('./features/produtos/produto-detalhe/produto-detalhe').then(
            (m) => m.ProdutoDetalhe,
          ),
        title: 'Fish Store — Detalhes do Produto',
      },

      // Rotas protegidas de usuário autenticado
      {
        path: 'usuario',
        loadComponent: () =>
          import('./features/usuario/perfil-usuario/perfil-usuario').then((m) => m.PerfilUsuario),
        canActivate: [authGuard],
        title: 'Fish Store — Meu Perfil',
      },
      {
        path: 'usuario/enderecos',
        loadComponent: () =>
          import('./features/enderecos/enderecos-lista/enderecos-lista').then(
            (m) => m.EnderecosLista,
          ),
        canActivate: [authGuard],
        title: 'Fish Store — Endereços de Entrega',
      },
      {
        path: 'usuario/enderecos/novo',
        loadComponent: () =>
          import('./features/enderecos/endereco-form/endereco-form').then((m) => m.EnderecoForm),
        canActivate: [authGuard],
        title: 'Fish Store — Novo Endereço',
      },
      {
        path: 'usuario/enderecos/:id/editar',
        loadComponent: () =>
          import('./features/enderecos/endereco-form/endereco-form').then((m) => m.EnderecoForm),
        canActivate: [authGuard],
        title: 'Fish Store — Editar Endereço',
      },

      {
        path: 'carrinho',
        loadComponent: () =>
          import('./features/carrinho/carrinho/carrinho').then((m) => m.Carrinho),
        canActivate: [authGuard],
        title: 'Fish Store — Carrinho',
      },

      {
        path: 'pedidos',
        loadComponent: () =>
          import('./features/pedidos/pedidos-lista/pedidos-lista').then((m) => m.PedidosLista),
        canActivate: [authGuard],
        title: 'Fish Store — Histórico de Pedidos',
      },
      {
        path: 'pedidos/novo',
        loadComponent: () =>
          import('./features/pedidos/checkout-pedido/checkout-pedido').then(
            (m) => m.CheckoutPedido,
          ),
        canActivate: [authGuard],
        title: 'Fish Store — Resumo do Pedido',
      },
      {
        path: 'pedidos/confirmacao/:id',
        loadComponent: () =>
          import('./features/pedidos/confirmacao-compra/confirmacao-compra').then(
            (m) => m.ConfirmacaoCompra,
          ),
        canActivate: [authGuard],
        title: 'Fish Store — Compra Finalizada',
      },
      {
        path: 'pedidos/:id',
        loadComponent: () =>
          import('./features/pedidos/pedido-detalhe/pedido-detalhe').then((m) => m.PedidoDetalhe),
        canActivate: [authGuard],
        title: 'Fish Store — Detalhes do Pedido',
      },
    ],
  },

  // Painel Administrativo
  {
    path: 'adm',
    component: AdmLayout,
    canActivate: [administradorGuard],
    canActivateChild: [administradorGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/adm/adm-home/adm-home').then((m) => m.AdmHome),
        title: 'Fish Store — Administração',
      },
      {
        path: 'lista-produto',
        loadComponent: () =>
          import('./features/adm/adm-lista-produto/adm-lista-produto').then(
            (m) => m.AdmListaProduto,
          ),
        title: 'Fish Store — Gestão de Produtos',
      },
      {
        path: 'produtos/novo',
        loadComponent: () =>
          import('./features/produtos/produto-form/produto-form').then((m) => m.ProdutoForm),
        title: 'Fish Store — Novo Produto',
      },
      {
        path: 'produtos/:id/editar',
        loadComponent: () =>
          import('./features/produtos/produto-form/produto-form').then((m) => m.ProdutoForm),
        title: 'Fish Store — Editar Produto',
      },
      {
        path: 'pedido',
        loadComponent: () =>
          import('./features/adm/adm-pedido/adm-pedido').then((m) => m.AdmPedido),
        title: 'Fish Store — Gestão de Pedidos',
      },
      { path: 'detalhe-pedido', redirectTo: 'pedido', pathMatch: 'full' },
      {
        path: 'detalhe-pedido/:id',
        loadComponent: () =>
          import('./features/adm/adm-detalhe-pedido/adm-detalhe-pedido').then(
            (m) => m.AdmDetalhePedido,
          ),
        title: 'Fish Store — Detalhe do Pedido',
      },
    ],
  },

  // Fallback
  { path: '**', redirectTo: '' },
];
