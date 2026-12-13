import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { LojaService } from '../../../core/loja/loja.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { EnderecoCard } from '../../enderecos/endereco-card/endereco-card';

@Component({
  selector: 'app-perfil-usuario',
  imports: [FormsModule, RouterLink, BotaoVoltar, EnderecoCard],
  templateUrl: './perfil-usuario.html',
  styleUrl: './perfil-usuario.css',
})
export class PerfilUsuario implements OnInit {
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
  protected readonly carregandoEnderecos = this.loja.carregandoEnderecos;
  protected readonly erroEnderecos = this.loja.erroEnderecos;

  ngOnInit(): void {
    void this.loja.carregarEnderecos();
  }

  protected get usuario() {
    return this.auth.usuario() ?? {
      nome: '',
      email: '',
      telefone: '',
      perfil: 'cliente' as const,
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
    void this.loja.removerEndereco(idEndereco);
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
