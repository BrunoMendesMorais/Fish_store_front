import { Component, input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../state/cart.service';
export interface Product { name: string; category: string; description: string; price: string; image: string; alt: string; badge?: string; }
@Component({ selector: 'app-product-card', standalone: true, imports: [RouterLink], templateUrl: './product-card.html' })
export class ProductCard { readonly product = input.required<Product>(); readonly cart = inject(CartService); add(event: Event): void { event.preventDefault(); event.stopPropagation(); this.cart.add(); } }
