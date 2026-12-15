import { Component, inject, input } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { LojaService } from '../loja/loja.service';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly loja = inject(LojaService);

  readonly tipo = input<'cliente' | 'adm'>('cliente');

  protected readonly usuario = this.auth.usuario;
  protected readonly autenticado = this.auth.autenticado;
  protected readonly isAdmin = this.auth.isAdmin;
  protected readonly quantidadeCarrinho = this.loja.quantidadeCarrinho;

  protected sair(): void {
    this.auth.logout().subscribe(() => {
      void this.router.navigateByUrl('/login');
    });
  }
}
