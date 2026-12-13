import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  protected email = '';
  protected senha = '';
  protected erro = '';

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  protected entrar(): void {
    const usuario = this.auth.entrar(this.email, this.senha);

    if (!usuario) {
      this.erro = 'Email ou senha inválidos.';
      return;
    }

    this.erro = '';
    void this.router.navigateByUrl(this.auth.rotaInicial);
  }
}
