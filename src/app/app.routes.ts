import { Routes } from '@angular/router';

// Layouts
import { ClienteLayout } from './core/cliente-layout/cliente-layout';
import { AdmLayout } from './core/adm-layout/adm-layout';

// Guards
import { administradorGuard, authGuard, visitanteGuard } from './core/auth/auth.guard';

// Autenticação
import { Login } from './features/auth/login/login';
import { CadastroUsuario } from './features/usuario/cadastro-usuario/cadastro-usuario';

// Área Pública e Cliente
import { Home } from './features/home/home';
import { ListaProdutos } from './features/produtos/lista-produtos/lista-produtos';
import { ProdutoDetalhe } from './features/produtos/produto-detalhe/produto-detalhe';
import { PerfilUsuario } from './features/usuario/perfil-usuario/perfil-usuario';
import { EnderecosLista } from './features/enderecos/enderecos-lista/enderecos-lista';
import { EnderecoForm } from './features/enderecos/endereco-form/endereco-form';
import { Carrinho } from './features/carrinho/carrinho/carrinho';
import { PedidosLista } from './features/pedidos/pedidos-lista/pedidos-lista';
import { CheckoutPedido } from './features/pedidos/checkout-pedido/checkout-pedido';
import { ConfirmacaoCompra } from './features/pedidos/confirmacao-compra/confirmacao-compra';
import { PedidoDetalhe } from './features/pedidos/pedido-detalhe/pedido-detalhe';

// Painel Administrativo
import { AdmHome } from './features/adm/adm-home/adm-home';
import { AdmListaProduto } from './features/adm/adm-lista-produto/adm-lista-produto';
import { ProdutoForm } from './features/produtos/produto-form/produto-form';
import { AdmPedido } from './features/adm/adm-pedido/adm-pedido';
import { AdmDetalhePedido } from './features/adm/adm-detalhe-pedido/adm-detalhe-pedido';

export const routes: Routes = [
  // Autenticação (tela cheia sem header/footer)
  { path: 'login', component: Login, canActivate: [visitanteGuard], title: 'Fish Store — Entrar' },
  { path: 'cadastro', component: CadastroUsuario, canActivate: [visitanteGuard], title: 'Fish Store — Cadastrar' },

  // Área Pública e do Cliente
  {
    path: '',
    component: ClienteLayout,
    children: [
      // Vitrine pública (visitantes, clientes e admins podem navegar)
      { path: '', component: Home, title: 'Fish Store — Vitrine' },
      { path: 'produtos', component: ListaProdutos, title: 'Fish Store — Produtos' },
      { path: 'produtos/novo', redirectTo: '/adm/produtos/novo', pathMatch: 'full' },
      { path: 'produtos/:id/editar', redirectTo: '/adm/produtos/:id/editar', pathMatch: 'full' },
      { path: 'produtos/:id', component: ProdutoDetalhe, title: 'Fish Store — Detalhes do Produto' },

      // Rotas protegidas de usuário autenticado
      { path: 'usuario', component: PerfilUsuario, canActivate: [authGuard], title: 'Fish Store — Meu Perfil' },
      { path: 'usuario/enderecos', component: EnderecosLista, canActivate: [authGuard], title: 'Fish Store — Endereços de Entrega' },
      { path: 'usuario/enderecos/novo', component: EnderecoForm, canActivate: [authGuard], title: 'Fish Store — Novo Endereço' },
      { path: 'usuario/enderecos/:id/editar', component: EnderecoForm, canActivate: [authGuard], title: 'Fish Store — Editar Endereço' },

      { path: 'carrinho', component: Carrinho, canActivate: [authGuard], title: 'Fish Store — Carrinho' },

      { path: 'pedidos', component: PedidosLista, canActivate: [authGuard], title: 'Fish Store — Histórico de Pedidos' },
      { path: 'pedidos/novo', component: CheckoutPedido, canActivate: [authGuard], title: 'Fish Store — Resumo do Pedido' },
      { path: 'pedidos/confirmacao/:id', component: ConfirmacaoCompra, canActivate: [authGuard], title: 'Fish Store — Compra Finalizada' },
      { path: 'pedidos/:id', component: PedidoDetalhe, canActivate: [authGuard], title: 'Fish Store — Detalhes do Pedido' },
    ],
  },

  // Painel Administrativo
  {
    path: 'adm',
    component: AdmLayout,
    canActivate: [administradorGuard],
    canActivateChild: [administradorGuard],
    children: [
      { path: '', component: AdmHome, title: 'Fish Store — Administração' },
      { path: 'lista-produto', component: AdmListaProduto, title: 'Fish Store — Gestão de Produtos' },
      { path: 'produtos/novo', component: ProdutoForm, title: 'Fish Store — Novo Produto' },
      { path: 'produtos/:id/editar', component: ProdutoForm, title: 'Fish Store — Editar Produto' },
      { path: 'pedido', component: AdmPedido, title: 'Fish Store — Gestão de Pedidos' },
      { path: 'detalhe-pedido', component: AdmDetalhePedido, title: 'Fish Store — Detalhe do Pedido' },
      { path: 'detalhe-pedido/:id', component: AdmDetalhePedido, title: 'Fish Store — Detalhe do Pedido' },
    ],
  },

  // Fallback
  { path: '**', redirectTo: '' },
];
