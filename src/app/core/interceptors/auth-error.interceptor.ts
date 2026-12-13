import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ApiErroResposta } from '../../model/apiErro';
import { AuthService } from '../auth/auth.service';

export const authErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !req.url.endsWith('/login') && !req.url.endsWith('/usuario/perfil')) {
        auth.limparSessaoLocal();
        void router.navigate(['/login'], { queryParams: { motivo: 'sessao_expirada' } });
      }

      const corpo = err.error as ApiErroResposta | null | undefined;
      if (err.status === 403 && corpo?.codigo === 'CONTA_INATIVA') {
        auth.limparSessaoLocal();
        void router.navigate(['/login'], { queryParams: { motivo: 'conta_inativa' } });
      }

      return throwError(() => err);
    }),
  );
};
