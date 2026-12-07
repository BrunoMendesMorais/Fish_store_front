import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteHeader } from '../../shared/site-header/site-header';
import { SiteFooter } from '../../shared/site-footer/site-footer';
import { ProductCard, Product } from '../../shared/product-card/product-card';
@Component({ selector: 'app-catalog-page', standalone: true, imports: [RouterLink, SiteHeader, SiteFooter, ProductCard], templateUrl: './catalog.html' })
export class CatalogPage {
  readonly searchTerm = inject(ActivatedRoute).snapshot.queryParamMap.get('q') ?? '';
  readonly products: Product[] = [
    { name: 'Vara de pesca Topzera', category: 'Varas de pesca', description: 'Leve, resistente e pronta para sua pr\u00f3xima aventura.', price: 'R$ 199,90', image: 'https://images.unsplash.com/photo-1637875702031-660145218281?auto=format&fit=crop&w=900&q=85', alt: 'Vara de pesca sobre um p\u00eder', badge: 'Mais vendido' },
    { name: 'Carretilha Mar\u00e9 300', category: 'Carretilhas', description: 'Arremessos suaves e recolhimento preciso.', price: 'R$ 349,90', image: 'https://images.unsplash.com/photo-1694287673605-1c08caa91452?auto=format&fit=crop&w=900&q=85', alt: 'Vara de pesca sobre a \u00e1gua', badge: 'Novo' },
    { name: 'Linha multifilamento 8X', category: 'Linhas', description: 'Alta resist\u00eancia e sensibilidade na medida.', price: 'R$ 89,90', image: 'https://images.unsplash.com/photo-1589741674970-8419ffa35099?auto=format&fit=crop&w=900&q=85', alt: 'Equipamento de pesca \u00e0 beira do lago' },
    { name: 'Kit de pesca essencial', category: 'Acess\u00f3rios', description: 'Tudo o que n\u00e3o pode faltar na sua caixa.', price: 'R$ 129,90', image: 'https://images.unsplash.com/photo-1624218656926-da680b8127c9?auto=format&fit=crop&w=900&q=85', alt: 'Vara de pesca em um lago' },
  ];
}
