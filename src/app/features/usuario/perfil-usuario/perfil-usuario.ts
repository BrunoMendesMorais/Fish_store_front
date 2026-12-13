import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { LojaService } from '../../../core/loja/loja.service';
import { ApiErroResposta } from '../../../model/apiErro';
import { Usuario } from '../../../model/usuario';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { validarArquivoImagem } from '../../../shared/utils/imagem-validacao';
import { EnderecoCard } from '../../enderecos/endereco-card/endereco-card';

@Component({
  selector: 'app-perfil-usuario',
  imports: [FormsModule, RouterLink, BotaoVoltar, EnderecoCard],
  templateUrl: './perfil-usuario.html',
  styleUrl: './perfil-usuario.css',
})
export class PerfilUsuario implements OnInit {
  private readonly loja = inject(LojaService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly editandoDados = signal(false);
  protected readonly salvandoPerfil = signal(false);
  protected readonly enviandoImagem = signal(false);
  protected readonly erroPerfil = signal('');
  protected nomeEditavel = '';
  protected telefoneEditavel = '';
  protected readonly enderecos = this.loja.enderecos;
  protected readonly carregandoEnderecos = this.loja.carregandoEnderecos;
  protected readonly erroEnderecos = this.loja.erroEnderecos;

  ngOnInit(): void {
    void this.loja.carregarEnderecos();
  }

  protected get usuario(): Usuario {
    return (
      this.auth.usuario() ?? {
        id_cliente: 0,
        nome: '',
        email: '',
        telefone: '',
        adm: false,
        link_imagem: null,
      }
    );
  }

  protected iniciarEdicao(): void {
    this.nomeEditavel = this.usuario.nome;
    this.telefoneEditavel = this.usuario.telefone;
    this.erroPerfil.set('');
    this.editandoDados.set(true);
  }

  protected salvarPerfil(): void {
    const nome = this.nomeEditavel.trim();
    const telefone = this.telefoneEditavel.trim();
    const digitos = telefone.replace(/\D/g, '');

    if (!nome || nome.length > 100) {
      this.erroPerfil.set('Informe um nome válido (até 100 caracteres).');
      return;
    }

    if (telefone.length > 20 || digitos.length !== 12) {
      this.erroPerfil.set('O telefone deve conter exatamente 12 dígitos numéricos (ex.: 55 99 9999-9999).');
      return;
    }

    this.salvandoPerfil.set(true);
    this.erroPerfil.set('');
    this.auth.atualizarPerfil(nome, telefone).subscribe({
      next: () => {
        this.salvandoPerfil.set(false);
        this.editandoDados.set(false);
      },
      error: (err: unknown) => {
        this.salvandoPerfil.set(false);
        this.erroPerfil.set(this.extrairMensagemErro(err, 'Não foi possível atualizar o perfil.'));
      },
    });
  }

  protected removerEndereco(idEndereco: number): void {
    void this.loja.removerEndereco(idEndereco);
  }

  protected alterarImagem(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const arquivo = input.files?.[0];
    input.value = '';
    if (!arquivo) return;

    const erroValidacao = validarArquivoImagem(arquivo);
    if (erroValidacao) {
      this.erroPerfil.set(erroValidacao);
      return;
    }

    this.erroPerfil.set('');
    this.enviandoImagem.set(true);
    this.auth.enviarImagemPerfil(arquivo).subscribe({
      next: () => {
        this.enviandoImagem.set(false);
      },
      error: (err: unknown) => {
        this.enviandoImagem.set(false);
        this.erroPerfil.set(this.extrairMensagemErro(err, 'Não foi possível enviar a foto de perfil.'));
      },
    });
  }

  protected removerImagem(): void {
    if (!this.usuario.link_imagem || this.enviandoImagem()) return;

    this.erroPerfil.set('');
    this.enviandoImagem.set(true);
    this.auth.removerImagemPerfil().subscribe({
      next: () => {
        this.enviandoImagem.set(false);
      },
      error: (err: unknown) => {
        this.enviandoImagem.set(false);
        this.erroPerfil.set(this.extrairMensagemErro(err, 'Não foi possível remover a foto de perfil.'));
      },
    });
  }

  protected sair(): void {
    this.auth.logout().subscribe(() => {
      void this.router.navigateByUrl('/login');
    });
  }

  private extrairMensagemErro(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) return 'Não foi possível conectar à API.';
      const corpo = err.error as ApiErroResposta | null | undefined;
      if (typeof corpo?.mensagem === 'string' && corpo.mensagem.trim()) {
        return corpo.mensagem;
      }
    }
    return fallback;
  }
}
