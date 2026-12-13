import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, PerfilAcesso } from './auth.service';

const exigirPerfil = (perfilNecessario: PerfilAcesso): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const usuario = auth.usuario();

  if (!usuario) return router.parseUrl('/login');
  if (usuario.perfil === perfilNecessario) return true;

  return router.parseUrl(auth.rotaInicial);
};

export const clienteGuard = exigirPerfil('cliente');
export const administradorGuard = exigirPerfil('adm');

export const visitanteGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.usuario() ? router.parseUrl(auth.rotaInicial) : true;
};
