import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteHeader } from '../../shared/site-header/site-header';
import { SiteFooter } from '../../shared/site-footer/site-footer';
@Component({ selector: 'app-profile-page', standalone: true, imports: [RouterLink, SiteHeader, SiteFooter], templateUrl: './profile.html' })
export class ProfilePage {}
