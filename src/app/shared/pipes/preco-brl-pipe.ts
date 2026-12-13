import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'precoBrl',
  pure: true,
})
export class PrecoBrlPipe implements PipeTransform {
  transform(valor: number | null | undefined): string {
    const numero = Number(valor ?? 0);
    return numero.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
}
