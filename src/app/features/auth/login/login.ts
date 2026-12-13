import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { aplicarErrosDaApi } from '../../../shared/utils/erros-api';
import { emailApiValidator, obrigatorioSemEspacosValidator } from '../../../shared/validators/auth.validators';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, BotaoVoltar],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly motivo = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('motivo'))),
    { initialValue: this.route.snapshot.queryParamMap.get('motivo') },
  );

  protected readonly avisoMotivo = computed(() => {
    const m = this.motivo();
    if (m === 'sessao_expirada') return 'Sua sessão expirou. Entre novamente para continuar.';
    if (m === 'conta_inativa') return 'Sua conta está inativa. Entre em contato com o suporte.';
    return '';
  });

  protected readonly carregando = signal(false);
  protected readonly erroGeral = signal('');

  protected readonly form = this.fb.group({
    email: ['', [obrigatorioSemEspacosValidator, emailApiValidator]],
    senha: ['', [Validators.required]],
  });

  protected erroCampo(campo: 'email' | 'senha'): string {
    const ctrl = this.form.controls[campo];
    if (!ctrl.touched || !ctrl.errors) return '';

    if (ctrl.errors['servidor']) return String(ctrl.errors['servidor']);
    if (ctrl.errors['required']) {
      return campo === 'email' ? 'Informe seu e-mail.' : 'Informe sua senha.';
    }
    if (ctrl.errors['emailInvalido']) {
      return 'Informe um e-mail válido (até 150 caracteres).';
    }
    return '';
  }

  protected entrar(): void {
    this.erroGeral.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, senha } = this.form.getRawValue();
    this.carregando.set(true);

    this.auth.login(email, senha).subscribe({
      next: () => {
        this.carregando.set(false);
        void this.router.navigateByUrl(this.auth.rotaInicial);
      },
      error: (err: unknown) => {
        this.carregando.set(false);
        this.erroGeral.set(aplicarErrosDaApi(this.form, err, 'E-mail ou senha inválidos.'));
      },
    });
  }
}
