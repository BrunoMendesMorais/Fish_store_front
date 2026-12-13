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
  readonly tipo = input<'cliente' | 'adm'>('cliente');
  protected readonly quantidadeCarrinho = inject(LojaService).quantidadeCarrinho;

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  protected sair(): void {
    this.auth.sair();
    void this.router.navigateByUrl('/login');
  }
}
