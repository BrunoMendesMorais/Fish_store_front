import { Routes } from '@angular/router';

// Institucional
import { Home } from './features/home/home';

// 3.1. Usuário e autenticação
import { Login } from './features/auth/login/login';
import { CadastroUsuario } from './features/usuario/cadastro-usuario/cadastro-usuario';
import { PerfilUsuario } from './features/usuario/perfil-usuario/perfil-usuario';

// 3.2. Endereços
import { EnderecosLista } from './features/enderecos/enderecos-lista/enderecos-lista';
import { EnderecoForm } from './features/enderecos/endereco-form/endereco-form';

// 3.3. Produtos
import { ListaProdutos } from './features/produtos/lista-produtos/lista-produtos';
import { ProdutoDetalhe } from './features/produtos/produto-detalhe/produto-detalhe';
import { ProdutoForm } from './features/produtos/produto-form/produto-form';

// 3.5. Carrinho
import { Carrinho } from './features/carrinho/carrinho/carrinho';

// 3.6. Pedidos
import { PedidosLista } from './features/pedidos/pedidos-lista/pedidos-lista';
import { PedidoDetalhe } from './features/pedidos/pedido-detalhe/pedido-detalhe';
import { CheckoutPedido } from './features/pedidos/checkout-pedido/checkout-pedido';

// Administração
import { AdmHome } from './features/adm/adm-home/adm-home';
import { AdmListaProduto } from './features/adm/adm-lista-produto/adm-lista-produto';
import { AdmPedido } from './features/adm/adm-pedido/adm-pedido';
import { AdmDetalhePedido } from './features/adm/adm-detalhe-pedido/adm-detalhe-pedido';

export const routes: Routes = [
  // Institucional
  { path: '', component: Home },

  // 3.1. Usuário e autenticação
  { path: 'login', component: Login },
  { path: 'cadastro', component: CadastroUsuario },
  { path: 'usuario', component: PerfilUsuario },

  // 3.2. Endereços
  { path: 'usuario/enderecos', component: EnderecosLista },
  { path: 'usuario/enderecos/novo', component: EnderecoForm },
  { path: 'usuario/enderecos/:id/editar', component: EnderecoForm },

  // 3.3. Produtos
  { path: 'produtos', component: ListaProdutos },
  { path: 'produtos/novo', component: ProdutoForm },
  { path: 'produtos/:id/editar', component: ProdutoForm },
  { path: 'produtos/:id', component: ProdutoDetalhe },

 
  // 3.5. Carrinho
  { path: 'carrinho', component: Carrinho },

  // 3.6. Pedidos
  { path: 'pedidos', component: PedidosLista },
  { path: 'pedidos/novo', component: CheckoutPedido },
  { path: 'pedidos/:id', component: PedidoDetalhe },

  // Administração
  { path: 'adm', component: AdmHome },
  { path: 'adm/lista-produto', component: AdmListaProduto },
  { path: 'adm/pedido', component: AdmPedido },
  { path: 'adm/detalhe-pedido', component: AdmDetalhePedido },

  // Fallback
  { path: '**', redirectTo: '' }
];