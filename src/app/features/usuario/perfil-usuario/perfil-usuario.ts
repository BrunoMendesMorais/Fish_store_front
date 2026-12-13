import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { LojaService } from '../../../core/loja/loja.service';
import { USUARIO_EXEMPLO } from '../../../model/dadosExemplo';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { EnderecoCard } from '../../enderecos/endereco-card/endereco-card';

@Component({
  selector: 'app-perfil-usuario',
  imports: [FormsModule, RouterLink, BotaoVoltar, EnderecoCard],
  templateUrl: './perfil-usuario.html',
  styleUrl: './perfil-usuario.css',
})
export class PerfilUsuario {
  private readonly loja = inject(LojaService);

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  protected readonly editandoDados = signal(false);
  protected readonly erroPerfil = signal('');
  protected nomeEditavel = '';
  protected telefoneEditavel = '';
  protected readonly enderecos = this.loja.enderecos;

  protected get usuario() {
    const usuarioAtual = this.auth.usuario();
    return {
      ...USUARIO_EXEMPLO,
      nome: usuarioAtual?.nome ?? USUARIO_EXEMPLO.nome,
      email: usuarioAtual?.email ?? USUARIO_EXEMPLO.email,
      telefone: usuarioAtual?.telefone ?? USUARIO_EXEMPLO.telefone,
      link_imagem: usuarioAtual?.link_imagem ?? USUARIO_EXEMPLO.link_imagem,
    };
  }

  protected iniciarEdicao(): void {
    this.nomeEditavel = this.usuario.nome;
    this.telefoneEditavel = this.usuario.telefone;
    this.erroPerfil.set('');
    this.editandoDados.set(true);
  }

  protected salvarPerfil(): void {
    if (!this.nomeEditavel.trim() || !this.telefoneEditavel.trim()) {
      this.erroPerfil.set('Informe seu nome e telefone.');
      return;
    }
    this.auth.atualizarPerfil(this.nomeEditavel, this.telefoneEditavel);
    this.editandoDados.set(false);
  }

  protected removerEndereco(idEndereco: number): void {
    this.loja.removerEndereco(idEndereco);
  }

  protected alterarImagem(evento: Event): void {
    const arquivo = (evento.target as HTMLInputElement).files?.[0];
    if (!arquivo) return;
    if (!arquivo.type.startsWith('image/') || arquivo.size > 2 * 1024 * 1024) {
      this.erroPerfil.set('Escolha uma imagem de até 2 MB.');
      return;
    }

    const leitor = new FileReader();
    leitor.onload = () => {
      if (typeof leitor.result === 'string') {
        this.auth.atualizarImagem(leitor.result);
        this.erroPerfil.set('');
      }
    };
    leitor.readAsDataURL(arquivo);
  }

  protected sair(): void {
    this.auth.sair();
    void this.router.navigateByUrl('/login');
  }
}
