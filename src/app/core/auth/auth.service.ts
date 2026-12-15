import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { catchError, finalize, firstValueFrom, map, Observable, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario } from '../../model/usuario';
import { resolverUrlMidia } from '../../shared/utils/erros-api';

export interface AuthResponse {
  mensagem: string;
  usuario: Usuario;
}

export interface DadosCadastroCliente {
  nome: string;
  telefone: string;
  email: string;
  senha: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly apiUrl = environment.apiUrl;

  private readonly sessaoAtual = signal<Usuario | null>(null);

  readonly usuario = this.sessaoAtual.asReadonly();
  readonly autenticado = computed(() => this.sessaoAtual() !== null);
  readonly isAdmin = computed(() => this.sessaoAtual()?.adm === true);

  get rotaInicial(): string {
    return this.isAdmin() ? '/adm' : '/';
  }

  login(email: string, senha: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, {
        email: email.trim().toLowerCase(),
        senha,
      })
      .pipe(tap((res) => this.sessaoAtual.set(this.normalizarUsuario(res.usuario))));
  }

  cadastrar(dados: DadosCadastroCliente): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/usuario`, {
        nome: dados.nome.trim(),
        email: dados.email.trim().toLowerCase(),
        senha: dados.senha,
        telefone: dados.telefone.trim(),
      })
      .pipe(tap((res) => this.sessaoAtual.set(this.normalizarUsuario(res.usuario))));
  }

  hidratarSessao(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return Promise.resolve();
    }

    return firstValueFrom(
      this.http.get<Usuario>(`${this.apiUrl}/usuario/perfil`).pipe(
        tap((usuario) => this.sessaoAtual.set(this.normalizarUsuario(usuario))),
        catchError(() => {
          this.sessaoAtual.set(null);
          return of(null);
        }),
      ),
    ).then(() => undefined);
  }

  logout(): Observable<void> {
    return this.http.post<unknown>(`${this.apiUrl}/logout`, {}).pipe(
      map(() => undefined),
      catchError(() => of(undefined)),
      finalize(() => this.sessaoAtual.set(null)),
    );
  }

  atualizarPerfil(nome: string, telefone: string): Observable<Usuario> {
    return this.http
      .put<Usuario>(`${this.apiUrl}/usuario`, {
        nome: nome.trim(),
        telefone: telefone.trim(),
      })
      .pipe(
        map((usuario) => this.normalizarUsuario(usuario)),
        tap((usuario) => this.sessaoAtual.set(usuario)),
      );
  }

  enviarImagemPerfil(arquivo: File): Observable<{ link_imagem: string | null }> {
    const formData = new FormData();
    formData.append('imagem', arquivo);

    return this.http
      .post<{ link_imagem: string | null }>(`${this.apiUrl}/usuario/perfil/imagem`, formData)
      .pipe(
        map((res) => ({ link_imagem: resolverUrlMidia(res.link_imagem) })),
        tap((res) => {
          this.sessaoAtual.update((atual) =>
            atual ? { ...atual, link_imagem: res.link_imagem } : atual,
          );
        }),
      );
  }

  removerImagemPerfil(): Observable<{ link_imagem: null }> {
    return this.http
      .delete<{ link_imagem: null }>(`${this.apiUrl}/usuario/perfil/imagem`)
      .pipe(
        tap(() => {
          this.sessaoAtual.update((atual) =>
            atual ? { ...atual, link_imagem: null } : atual,
          );
        }),
      );
  }

  limparSessaoLocal(): void {
    this.sessaoAtual.set(null);
  }

  private normalizarUsuario(usuario: Usuario): Usuario {
    return {
      ...usuario,
      link_imagem: resolverUrlMidia(usuario.link_imagem),
    };
  }
}
