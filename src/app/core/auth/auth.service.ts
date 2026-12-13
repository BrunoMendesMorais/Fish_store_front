import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

export type PerfilAcesso = 'cliente' | 'adm';

export interface UsuarioAutenticado {
  nome: string;
  email: string;
  telefone: string;
  perfil: PerfilAcesso;
  link_imagem?: string;
}

interface Conta extends UsuarioAutenticado {
  senha: string;
}

export interface DadosCadastroCliente {
  nome: string;
  telefone: string;
  email: string;
  senha: string;
}

const CHAVE_SESSAO = 'fish-store-sessao';
const CHAVE_CLIENTES = 'fish-store-clientes';
const CHAVE_PERFIL = 'fish-store-perfil:';

const CONTAS_DEMO: Conta[] = [
  {
    nome: 'Cliente Fish Store',
    email: 'cliente@fishstore.com',
    telefone: '(11) 99999-0000',
    senha: 'cliente123',
    perfil: 'cliente',
  },
  {
    nome: 'Administrador Fish Store',
    email: 'admin@fishstore.com',
    telefone: '(11) 99999-0001',
    senha: 'admin123',
    perfil: 'adm',
  },
];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly sessaoAtual = signal<UsuarioAutenticado | null>(this.lerSessao());
  private readonly clientesCadastrados = this.lerClientes();

  readonly usuario = this.sessaoAtual.asReadonly();

  entrar(email: string, senha: string): UsuarioAutenticado | null {
    const emailNormalizado = email.trim().toLowerCase();
    const conta = [...CONTAS_DEMO, ...this.clientesCadastrados].find(
      (item) => item.email.toLowerCase() === emailNormalizado && item.senha === senha,
    );

    if (!conta) return null;

    const { senha: _senha, ...contaSemSenha } = conta;
    const usuario = this.aplicarPreferencias(contaSemSenha);
    this.salvarSessao(usuario);
    this.sessaoAtual.set(usuario);
    return usuario;
  }

  cadastrarCliente(dados: DadosCadastroCliente): boolean {
    const email = dados.email.trim().toLowerCase();
    const emailEmUso = [...CONTAS_DEMO, ...this.clientesCadastrados].some(
      (conta) => conta.email.toLowerCase() === email,
    );

    if (emailEmUso) return false;

    const novaConta: Conta = {
      nome: dados.nome.trim(),
      telefone: dados.telefone.trim(),
      email,
      senha: dados.senha,
      perfil: 'cliente',
    };

    this.clientesCadastrados.push(novaConta);
    this.salvarClientes();
    const { senha: _senha, ...usuario } = novaConta;
    this.salvarSessao(usuario);
    this.sessaoAtual.set(usuario);
    return true;
  }

  sair(): void {
    this.sessaoAtual.set(null);
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      localStorage.removeItem(CHAVE_SESSAO);
    } catch {
      // A sessao em memoria tambem e encerrada quando o armazenamento nao esta disponivel.
    }
  }

  atualizarPerfil(nome: string, telefone: string): void {
    const atual = this.sessaoAtual();
    if (!atual) return;
    const atualizado = { ...atual, nome: nome.trim(), telefone: telefone.trim() };
    this.sessaoAtual.set(atualizado);
    this.salvarPreferencias(atualizado);
    this.salvarSessao(atualizado);
  }

  atualizarImagem(linkImagem: string): void {
    const atual = this.sessaoAtual();
    if (!atual) return;
    const atualizado = { ...atual, link_imagem: linkImagem };
    this.sessaoAtual.set(atualizado);
    this.salvarPreferencias(atualizado);
    this.salvarSessao(atualizado);
  }

  get rotaInicial(): string {
    return this.sessaoAtual()?.perfil === 'adm' ? '/adm' : '/';
  }

  private lerSessao(): UsuarioAutenticado | null {
    if (!isPlatformBrowser(this.platformId)) return null;

    try {
      const valor = localStorage.getItem(CHAVE_SESSAO);
      if (!valor) return null;

      const usuario = JSON.parse(valor) as UsuarioAutenticado;
      if (
        typeof usuario.nome === 'string' &&
        typeof usuario.email === 'string' &&
        typeof usuario.telefone === 'string' &&
        (usuario.link_imagem === undefined || typeof usuario.link_imagem === 'string') &&
        (usuario.perfil === 'cliente' || usuario.perfil === 'adm')
      ) {
        return usuario;
      }
    } catch {
      // Uma sessao invalida ou indisponivel volta para a tela de login.
    }

    return null;
  }

  private lerClientes(): Conta[] {
    if (!isPlatformBrowser(this.platformId)) return [];

    try {
      const valor = localStorage.getItem(CHAVE_CLIENTES);
      if (!valor) return [];

      const contas = JSON.parse(valor) as Conta[];
      return Array.isArray(contas)
        ? contas.filter(
            (conta) =>
              typeof conta.nome === 'string' &&
              typeof conta.email === 'string' &&
              typeof conta.telefone === 'string' &&
              typeof conta.senha === 'string' &&
              conta.perfil === 'cliente',
          )
        : [];
    } catch {
      return [];
    }
  }

  private salvarSessao(usuario: UsuarioAutenticado): void {
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      localStorage.setItem(CHAVE_SESSAO, JSON.stringify(usuario));
    } catch {
      // A navegacao segue usando a sessao em memoria nesta aba.
    }
  }

  private salvarClientes(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      localStorage.setItem(CHAVE_CLIENTES, JSON.stringify(this.clientesCadastrados));
    } catch {
      // O cadastro continua disponivel em memoria durante esta navegacao.
    }
  }

  private aplicarPreferencias(usuario: UsuarioAutenticado): UsuarioAutenticado {
    if (!isPlatformBrowser(this.platformId)) return usuario;
    try {
      const valor = localStorage.getItem(`${CHAVE_PERFIL}${encodeURIComponent(usuario.email.toLowerCase())}`);
      if (!valor) return usuario;
      const preferencias = JSON.parse(valor) as Partial<UsuarioAutenticado>;
      return {
        ...usuario,
        nome: typeof preferencias.nome === 'string' ? preferencias.nome : usuario.nome,
        telefone: typeof preferencias.telefone === 'string' ? preferencias.telefone : usuario.telefone,
        link_imagem: typeof preferencias.link_imagem === 'string' ? preferencias.link_imagem : usuario.link_imagem,
      };
    } catch {
      return usuario;
    }
  }

  private salvarPreferencias(usuario: UsuarioAutenticado): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      localStorage.setItem(
        `${CHAVE_PERFIL}${encodeURIComponent(usuario.email.toLowerCase())}`,
        JSON.stringify({ nome: usuario.nome, telefone: usuario.telefone, link_imagem: usuario.link_imagem }),
      );
    } catch {
      // A alteracao de perfil permanece disponivel durante esta sessao.
    }
  }
}
