import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const EMAIL_API_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const obrigatorioSemEspacosValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const valor = String(control.value ?? '');
  return valor.trim().length > 0 ? null : { required: true };
};

export const emailApiValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const valor = String(control.value ?? '').trim();
  if (!valor) return null;
  if (valor.length > 150 || !EMAIL_API_REGEX.test(valor)) {
    return { emailInvalido: true };
  }
  return null;
};

/**
 * RN03 da API: após remover caracteres não numéricos (`\D`),
 * deve possuir exatamente 12 dígitos e texto total <= 20 caracteres.
 */
export const telefone12DigitosValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const bruto = String(control.value ?? '');
  if (!bruto.trim()) return null;

  const digitos = bruto.replace(/\D/g, '');
  if (bruto.length > 20 || digitos.length !== 12) {
    return { telefone12Digitos: true };
  }
  return null;
};
