import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Wallet, Categoria, Transaccion } from './models';
import { CONTEXTO_HEADER, ContextoId } from './context.service';

@Injectable({ providedIn: 'root' })
export class FinanzasService {
  private readonly baseUrl = '/api/finanzas';

  constructor(private readonly http: HttpClient) {}

  // Wallets
  getWallets(): Observable<Wallet[]> {
    return this.http.get<Wallet[]>(`${this.baseUrl}/wallets`);
  }

  getTodasWallets(): Observable<Wallet[]> {
    return this.http.get<Wallet[]>(`${this.baseUrl}/wallets/todas`);
  }

  createWallet(wallet: Record<string, unknown>): Observable<Wallet> {
    return this.http.post<Wallet>(`${this.baseUrl}/wallets`, wallet);
  }

  deleteWallet(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/wallets/${id}`);
  }

  // Categorías
  getCategorias(contextoOverride?: ContextoId): Observable<Categoria[]> {
    const headers = contextoOverride ? new HttpHeaders({ [CONTEXTO_HEADER]: contextoOverride }) : undefined;
    return this.http.get<Categoria[]>(`${this.baseUrl}/categorias`, { headers });
  }

  createCategoria(categoria: Record<string, unknown>): Observable<Categoria> {
    return this.http.post<Categoria>(`${this.baseUrl}/categorias`, categoria);
  }

  actualizarCategoria(id: number, categoria: Record<string, unknown>): Observable<Categoria> {
    return this.http.put<Categoria>(`${this.baseUrl}/categorias/${id}`, categoria);
  }

  deleteCategoria(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/categorias/${id}`);
  }

  // Transacciones
  getTransacciones(filtro?: { mes?: string; anio?: string | number }, contextoOverride?: ContextoId): Observable<Transaccion[]> {
    let params = new HttpParams();
    if (filtro?.mes) {
      params = params.set('mes', filtro.mes);
    } else if (filtro?.anio !== undefined && filtro?.anio !== null && String(filtro.anio) !== '') {
      params = params.set('anio', String(filtro.anio));
    }
    const headers = contextoOverride ? new HttpHeaders({ [CONTEXTO_HEADER]: contextoOverride }) : undefined;
    return this.http.get<Transaccion[]>(`${this.baseUrl}/transacciones`, { params, headers });
  }

  createTransaccion(transaccion: Record<string, unknown>): Observable<Transaccion> {
    return this.http.post<Transaccion>(`${this.baseUrl}/transacciones`, transaccion);
  }

  actualizarTransaccion(id: number, transaccion: Record<string, unknown>): Observable<Transaccion> {
    return this.http.put<Transaccion>(`${this.baseUrl}/transacciones/${id}`, transaccion);
  }

  deleteTransaccion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/transacciones/${id}`);
  }

  realizarTraspaso(request: {
    walletOrigenId: number;
    walletDestinoId?: number;
    contextoDestino?: ContextoId;
    importe: number;
    fecha: string;
    descripcion?: string;
  }): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/transacciones/traspaso`, request);
  }

  cambiarPassword(passwordActual: string, passwordNueva: string): Observable<void> {
    return this.http.put<void>('/api/seguridad/password', { passwordActual, passwordNueva });
  }
}
