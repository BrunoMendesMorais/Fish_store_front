import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteHeader } from '../../shared/site-header/site-header';
import { SiteFooter } from '../../shared/site-footer/site-footer';
@Component({ selector: 'app-checkout-page', standalone: true, imports: [RouterLink, SiteHeader, SiteFooter], templateUrl: './checkout.html' })
export class CheckoutPage {}
