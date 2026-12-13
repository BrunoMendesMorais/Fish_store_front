import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { BotaoVoltar } from '../../../shared/botao-voltar/botao-voltar';
import { aplicarErrosDaApi } from '../../../shared/utils/erros-api';
import {
  emailApiValidator,
  obrigatorioSemEspacosValidator,
  telefone12DigitosValidator,
} from '../../../shared/validators/auth.validators';

@Component({
  selector: 'app-cadastro-usuario',
  imports: [ReactiveFormsModule, RouterLink, BotaoVoltar],
  templateUrl: './cadastro-usuario.html',
  styleUrl: './cadastro-usuario.css',
})
export class CadastroUsuario {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly carregando = signal(false);
  protected readonly erroGeral = signal('');

  protected readonly form = this.fb.group({
    nome: ['', [obrigatorioSemEspacosValidator, Validators.maxLength(100)]],
    telefone: ['', [obrigatorioSemEspacosValidator, telefone12DigitosValidator]],
    email: ['', [obrigatorioSemEspacosValidator, emailApiValidator]],
    senha: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
  });

  protected erroCampo(campo: 'nome' | 'telefone' | 'email' | 'senha'): string {
    const ctrl = this.form.controls[campo];
    if (!ctrl.touched || !ctrl.errors) return '';

    if (ctrl.errors['servidor']) return String(ctrl.errors['servidor']);
    if (ctrl.errors['required']) {
      const rotulos: Record<typeof campo, string> = {
        nome: 'Informe seu nome.',
        telefone: 'Informe seu telefone.',
        email: 'Informe seu e-mail.',
        senha: 'Informe sua senha.',
      };
      return rotulos[campo];
    }
    if (ctrl.errors['maxlength']) {
      return campo === 'nome'
        ? 'O nome deve ter no máximo 100 caracteres.'
        : 'A senha deve ter no máximo 72 caracteres.';
    }
    if (ctrl.errors['minlength']) {
      return 'A senha deve ter entre 8 e 72 caracteres.';
    }
    if (ctrl.errors['telefone12Digitos']) {
      return 'O telefone deve conter exatamente 12 dígitos (ex.: 55 99 9999-9999).';
    }
    if (ctrl.errors['emailInvalido']) {
      return 'Informe um e-mail válido (até 150 caracteres).';
    }
    return '';
  }

  protected cadastrar(): void {
    this.erroGeral.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dados = this.form.getRawValue();
    this.carregando.set(true);

    this.auth.cadastrar(dados).subscribe({
      next: () => {
        this.carregando.set(false);
        void this.router.navigateByUrl(this.auth.rotaInicial);
      },
      error: (err: unknown) => {
        this.carregando.set(false);
        this.erroGeral.set(aplicarErrosDaApi(this.form, err, 'Não foi possível concluir o cadastro.'));
      },
    });
  }
}
