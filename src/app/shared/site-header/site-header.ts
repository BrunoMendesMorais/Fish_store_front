import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../state/cart.service';
@Component({ selector: 'app-site-header', standalone: true, imports: [RouterLink, FormsModule], templateUrl: './site-header.html' })
export class SiteHeader {
  readonly cart = inject(CartService);
  private readonly router = inject(Router);
  query = '';
  search(event: Event): void { event.preventDefault(); this.router.navigate(['/products'], { queryParams: this.query.trim() ? { q: this.query.trim() } : {} }); }
}
