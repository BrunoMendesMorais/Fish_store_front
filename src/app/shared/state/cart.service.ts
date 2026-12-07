import { Injectable, signal } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class CartService {
  readonly count = signal(0);
  add(quantity = 1): void { this.count.update((value) => value + quantity); }
  remove(quantity = 1): void { this.count.update((value) => Math.max(0, value - quantity)); }
}
