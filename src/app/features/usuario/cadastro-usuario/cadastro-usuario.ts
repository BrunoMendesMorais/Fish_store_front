import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';

@Component({
  selector: 'app-cadastro-usuario',
  imports: [FormsModule, RouterLink, BotaoVoltar],
  templateUrl: './cadastro-usuario.html',
  styleUrl: './cadastro-usuario.css',
})
export class CadastroUsuario {
  protected nome = '';
  protected telefone = '';
  protected email = '';
  protected senha = '';
  protected erro = '';

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  protected cadastrar(): void {
    const sucesso = this.auth.cadastrarCliente({
      nome: this.nome,
      telefone: this.telefone,
      email: this.email,
      senha: this.senha,
    });

    if (!sucesso) {
      this.erro = 'Este email já está cadastrado.';
      return;
    }

    void this.router.navigateByUrl('/');
  }
}
