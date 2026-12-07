import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminHeader } from '../../../shared/admin-header/admin-header';
import { SiteFooter } from '../../../shared/site-footer/site-footer';
@Component({ selector: 'app-admin-product-form', standalone: true, imports: [RouterLink, AdminHeader, SiteFooter], templateUrl: './product-form.html' })
export class AdminProductFormPage {}
