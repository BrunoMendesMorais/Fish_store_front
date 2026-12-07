import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteHeader } from '../../shared/site-header/site-header';
import { SiteFooter } from '../../shared/site-footer/site-footer';
import { CartService } from '../../shared/state/cart.service';
@Component({ selector: 'app-product-page', standalone: true, imports: [RouterLink, SiteHeader, SiteFooter], templateUrl: './product.html' })
export class ProductPage { readonly cart = inject(CartService); quantity = 1; add(): void { this.cart.add(this.quantity); } }
