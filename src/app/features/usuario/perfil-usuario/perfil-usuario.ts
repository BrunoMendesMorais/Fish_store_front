import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { ENDERECOS_EXEMPLO, USUARIO_EXEMPLO } from '../../../model/dadosExemplo';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { EnderecoCard } from '../../enderecos/endereco-card/endereco-card';

@Component({
  selector: 'app-perfil-usuario',
  imports: [RouterLink, BotaoVoltar, EnderecoCard],
  templateUrl: './perfil-usuario.html',
  styleUrl: './perfil-usuario.css',
})
export class PerfilUsuario {
  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  protected get usuario() {
    const usuarioAtual = this.auth.usuario();
    return {
      ...USUARIO_EXEMPLO,
      nome: usuarioAtual?.nome ?? USUARIO_EXEMPLO.nome,
      email: usuarioAtual?.email ?? USUARIO_EXEMPLO.email,
      telefone: usuarioAtual?.telefone ?? USUARIO_EXEMPLO.telefone,
    };
  }

  protected readonly enderecos = ENDERECOS_EXEMPLO;

  protected sair(): void {
    this.auth.sair();
    void this.router.navigateByUrl('/login');
  }
}
