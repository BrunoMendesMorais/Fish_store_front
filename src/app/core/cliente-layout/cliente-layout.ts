import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '../header/header';
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-cliente-layout',
  imports: [RouterOutlet, Header, Footer],
  template: `
    <app-header tipo="cliente" />
    <main class="layout-main">
      <router-outlet />
    </main>
    <app-footer />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .layout-main {
      flex: 1;
    }
  `,
})
export class ClienteLayout {}
