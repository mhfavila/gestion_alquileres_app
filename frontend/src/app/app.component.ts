import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ContextoId, ContextService, PIN_STORAGE_KEY } from './core/context.service';
import { FinanzasService } from './core/finanzas.service';
import { InmobiliariaService } from './core/inmobiliaria.service';
import { Wallet, Categoria, Transaccion, Inmueble, Inquilino, Contrato } from './core/models';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <main class="min-h-screen bg-slate-950 text-slate-100">
      @if (bloqueado()) {
        <div class="flex min-h-screen items-center justify-center px-4">
          <div class="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">
            <p class="text-xs uppercase tracking-widest text-emerald-400">Acceso protegido</p>
            <h1 class="mt-1 text-2xl font-semibold">Gestión Multi-Contexto</h1>
            <p class="mt-2 text-sm text-slate-400">Introduce el PIN maestro para desbloquear la sesión.</p>

            <form (ngSubmit)="desbloquear()" class="mt-6 space-y-4">
              <div>
                <input
                  type="password"
                  name="pinAcceso"
                  [ngModel]="pinAccesoInput()"
                  (ngModelChange)="pinAccesoInput.set($event)"
                  placeholder="Introduce la clave de acceso"
                  class="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  required
                  autofocus />
              </div>

              @if (errorPin()) {
                <p class="rounded bg-red-500/10 px-3 py-2 text-xs text-red-400">
                  {{ errorPin() }}
                </p>
              }

              <button
                type="submit"
                class="w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-medium text-slate-950 hover:bg-emerald-400">
                Desbloquear
              </button>
            </form>
          </div>
        </div>
      } @else {
      <header class="mx-auto max-w-6xl px-6 py-8">
        <div class="flex items-start justify-between">
          <div>
            <p class="text-xs uppercase tracking-widest text-slate-400">Contexto activo</p>
            <h1 class="mt-1 text-2xl font-semibold">{{ titulo() }}</h1>
            <p class="mt-2 text-sm text-slate-400">{{ descripcion() }}</p>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              (click)="mostrarFormCambioClave.set(!mostrarFormCambioClave())"
              class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800">
              🔑 Cambiar clave
            </button>
            <button
              type="button"
              (click)="bloquearSesion()"
              class="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800">
              🔒 Bloquear
            </button>
          </div>
        </div>

        @if (mostrarFormCambioClave()) {
          <form (ngSubmit)="cambiarClaveAcceso()" class="mt-4 rounded-lg border border-slate-800 bg-slate-900 p-4">
            <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
              <input
                type="password"
                name="passwordActual"
                [ngModel]="passwordActualInput()"
                (ngModelChange)="passwordActualInput.set($event)"
                placeholder="Clave actual"
                class="rounded bg-slate-800 px-3 py-2 text-sm text-white border border-slate-700"
                required />
              <input
                type="password"
                name="passwordNueva"
                [ngModel]="passwordNuevaInput()"
                (ngModelChange)="passwordNuevaInput.set($event)"
                placeholder="Nueva clave (mín. 4 caracteres)"
                class="rounded bg-slate-800 px-3 py-2 text-sm text-white border border-slate-700"
                required
                minlength="4" />
              <div class="flex gap-2">
                <button
                  type="submit"
                  class="flex-1 rounded bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400">
                  Guardar clave
                </button>
                <button
                  type="button"
                  (click)="mostrarFormCambioClave.set(false)"
                  class="rounded bg-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-600">
                  Cancelar
                </button>
              </div>
            </div>
            @if (mensajeCambioClave()) {
              <p class="mt-2 text-xs text-emerald-400">{{ mensajeCambioClave() }}</p>
            }
          </form>
        }
        <div class="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <nav class="flex flex-wrap gap-2" aria-label="Cambiar contexto">
            @for (opcion of opciones; track opcion.id) {
              <button
                type="button"
                class="rounded-full px-4 py-1.5 text-sm font-medium"
                [class.bg-emerald-400]="!vistaEstadisticas() && contexto() === opcion.id"
                [class.text-slate-950]="!vistaEstadisticas() && contexto() === opcion.id"
                [class.bg-slate-800]="vistaEstadisticas() || contexto() !== opcion.id"
                [class.text-slate-100]="vistaEstadisticas() || contexto() !== opcion.id"
                [attr.aria-pressed]="!vistaEstadisticas() && contexto() === opcion.id"
                (click)="cambiar(opcion.id)">
                {{ opcion.etiqueta }}
              </button>
            }
            <button
              type="button"
              class="rounded-full px-4 py-1.5 text-sm font-medium transition-colors"
              [class.bg-emerald-400]="vistaEstadisticas()"
              [class.text-slate-950]="vistaEstadisticas()"
              [class.bg-slate-800]="!vistaEstadisticas()"
              [class.text-slate-100]="!vistaEstadisticas()"
              [attr.aria-pressed]="vistaEstadisticas()"
              (click)="abrirEstadisticas()">
              📊 Estadísticas
            </button>
          </nav>

          <!-- Barra de filtro de periodo temporal global y exportación CSV -->
          <div class="flex flex-wrap items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 border border-slate-800" aria-label="Filtro de periodo temporal">
            <span class="text-xs font-medium uppercase tracking-wider text-slate-400">Periodo:</span>
            <select
              name="modoPeriodo"
              [ngModel]="modoPeriodo()"
              (ngModelChange)="modoPeriodo.set($event)"
              class="rounded bg-slate-800 px-3 py-1.5 text-sm text-slate-100 border border-slate-700">
              <option value="MENSUAL">Mes actual / Mensual</option>
              <option value="ANUAL">Anual</option>
              <option value="HISTORICO">Todo el histórico</option>
            </select>

            @if (modoPeriodo() === 'MENSUAL') {
              <input
                type="month"
                name="filtroMes"
                [ngModel]="filtroMes()"
                (ngModelChange)="filtroMes.set($event)"
                class="rounded bg-slate-800 px-3 py-1.5 text-sm text-slate-100 border border-slate-700" />
            }

            @if (modoPeriodo() === 'ANUAL') {
              <select
                name="filtroAnio"
                [ngModel]="filtroAnio()"
                (ngModelChange)="filtroAnio.set($event)"
                class="rounded bg-slate-800 px-3 py-1.5 text-sm text-slate-100 border border-slate-700">
                @for (anio of aniosDisponibles(); track anio) {
                  <option [value]="anio">{{ anio }}</option>
                }
              </select>
            }

            <button
              type="button"
              (click)="exportarCSV()"
              class="rounded bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/30">
              📥 Exportar CSV
            </button>
          </div>
        </div>
      </header>

      <div class="mx-auto max-w-6xl px-6 pb-12">
        <!-- Banner global de integridad referencial / avisos 409 -->
        @if (errorIntegridadUI()) {
          <div class="mb-6 flex items-center justify-between rounded-lg border border-red-500/40 bg-red-500/15 px-4 py-3 text-sm text-red-300">
            <span>⚠️ {{ errorIntegridadUI() }}</span>
            <button type="button" (click)="errorIntegridadUI.set('')" class="text-xs text-red-200 hover:underline">Cerrar</button>
          </div>
        }

        @if (vistaEstadisticas()) {
          <!-- Vista / Pestaña: Estadísticas y Análisis de Gastos -->
          <section class="space-y-6">
            <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 class="text-xl font-semibold text-emerald-400">📊 Estadísticas y Análisis de Gastos</h2>
                <p class="text-xs text-slate-400">
                  Analiza partidas transversales (seguros, suministros, reparaciones, comunidad/IBI, hipotecas) en Cartera, Casa o Consolidado Global · Periodo: <span class="text-slate-200 font-medium">{{ etiquetaPeriodo() }}</span>
                </p>
              </div>
              @if (tienenFiltrosEstadisticasActivos()) {
                <button
                  type="button"
                  (click)="limpiarFiltrosEstadisticas()"
                  class="self-start rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-700">
                  ✖ Limpiar filtros
                </button>
              }
            </div>

            <!-- Barra de Filtros Analíticos y Buscador Inteligente -->
            <div class="rounded-lg border border-slate-800 bg-slate-900 p-4 space-y-4">
              <!-- Chips de acceso rápido (1 clic) -->
              <div>
                <span class="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-400">
                  Filtros rápidos de partidas transversales (1 clic):
                </span>
                <div class="flex flex-wrap gap-2">
                  @for (chip of chipsBusquedaRapida; track chip.etiqueta) {
                    <button
                      type="button"
                      (click)="aplicarChipEstadisticas(chip.query)"
                      class="rounded-full border px-3 py-1 text-xs font-medium transition-colors"
                      [class.bg-emerald-500]="statsBusqueda() === chip.query"
                      [class.text-slate-950]="statsBusqueda() === chip.query"
                      [class.border-emerald-400]="statsBusqueda() === chip.query"
                      [class.bg-slate-800]="statsBusqueda() !== chip.query"
                      [class.text-slate-200]="statsBusqueda() !== chip.query"
                      [class.border-slate-700]="statsBusqueda() !== chip.query">
                      {{ chip.etiqueta }}
                    </button>
                  }
                </div>
              </div>

              <!-- Selectores de Alcance, Inmueble, Categoría y Buscador por palabras clave -->
              <div class="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label class="mb-1 block text-xs text-slate-400">Alcance (Scope)</label>
                  <select
                    name="statsScope"
                    [ngModel]="statsScope()"
                    (ngModelChange)="cambiarStatsScope($event)"
                    class="w-full rounded border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white">
                    <option value="ACTUAL">Contexto actual ({{ etiquetaContexto(contexto()) }})</option>
                    <option value="REAL_ESTATE">Cartera (REAL_ESTATE)</option>
                    <option value="HOME">Casa (HOME)</option>
                    <option value="GLOBAL">Global (Cartera + Casa)</option>
                  </select>
                </div>

                @if (statsIncluyeInmobiliario()) {
                  <div>
                    <label class="mb-1 block text-xs text-slate-400">Inmueble</label>
                    <select
                      name="statsInmuebleId"
                      [ngModel]="statsInmuebleId()"
                      (ngModelChange)="cambiarStatsInmueble($event)"
                      class="w-full rounded border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white">
                      <option [value]="0">Todos los inmuebles</option>
                      @for (inm of statsInmueblesDisponibles(); track inm.id) {
                        <option [value]="inm.id">{{ inm.direccion }}</option>
                      }
                    </select>
                  </div>
                }

                <div>
                  <label class="mb-1 block text-xs text-slate-400">Categoría</label>
                  <select
                    name="statsCategoriaKey"
                    [ngModel]="statsCategoriaKey()"
                    (ngModelChange)="statsCategoriaKey.set($event)"
                    class="w-full rounded border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white">
                    <option value="TODAS">Todas las categorías</option>
                    @for (cat of statsCategoriasDisponibles(); track cat.key) {
                      <option [value]="cat.key">{{ cat.etiqueta }}</option>
                    }
                  </select>
                </div>

                <div [class.lg:col-span-2]="!statsIncluyeInmobiliario()">
                  <label class="mb-1 block text-xs text-slate-400">Buscador inteligente (términos separados por coma = OR)</label>
                  <div class="flex gap-2">
                    <input
                      type="text"
                      name="statsBusqueda"
                      [ngModel]="statsBusqueda()"
                      (ngModelChange)="statsBusqueda.set($event)"
                      placeholder="Ej: suministro, luz, agua, gas, segur..."
                      class="w-full rounded border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none" />
                    @if (tienenFiltrosEstadisticasActivos()) {
                      <button
                        type="button"
                        (click)="limpiarFiltrosEstadisticas()"
                        title="Limpiar filtros"
                        class="shrink-0 rounded border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700">
                        Limpiar
                      </button>
                    }
                  </div>
                </div>
              </div>
            </div>

            <!-- Panel de 4 KPIs Dinámicos (sobre los gastos filtrados) -->
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div class="rounded-lg border border-red-500/30 bg-red-500/10 p-4">
                <p class="text-xs font-medium uppercase tracking-wider text-red-300/80">Gasto filtrado total</p>
                <p class="mt-1 text-2xl font-bold text-red-400">
                  -{{ formatearMoneda(statsGastoFiltradoTotal()) }}
                </p>
                <p class="mt-1 text-xs text-slate-400">
                  Base alcance ({{ etiquetaPeriodo() }}): -{{ formatearMoneda(statsGastoTotalAlcance()) }}
                </p>
              </div>

              <div class="rounded-lg border border-slate-800 bg-slate-900 p-4">
                <p class="text-xs font-medium uppercase tracking-wider text-slate-400">Peso sobre el gasto total</p>
                <p class="mt-1 text-2xl font-bold text-emerald-400">
                  {{ statsPesoPorcentaje().toFixed(1).replace('.', ',') }} %
                </p>
                <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    class="h-full rounded-full bg-emerald-400 transition-all"
                    [style.width.%]="statsPesoPorcentaje() > 100 ? 100 : statsPesoPorcentaje()"></div>
                </div>
              </div>

              <div class="rounded-lg border border-slate-800 bg-slate-900 p-4">
                <p class="text-xs font-medium uppercase tracking-wider text-slate-400">Media mensual</p>
                <p class="mt-1 text-2xl font-bold text-slate-100">
                  {{ formatearMoneda(statsMediaMensual()) }}
                </p>
                <p class="mt-1 text-xs text-slate-400">
                  Promedio en {{ statsNumeroMesesEvaluados() }} {{ statsNumeroMesesEvaluados() === 1 ? 'mes' : 'meses' }}
                </p>
              </div>

              <div class="rounded-lg border border-slate-800 bg-slate-900 p-4">
                <p class="text-xs font-medium uppercase tracking-wider text-slate-400">Nº de movimientos</p>
                <p class="mt-1 text-2xl font-bold text-amber-400">
                  {{ statsGastosFiltrados().length }} {{ statsGastosFiltrados().length === 1 ? 'recibo' : 'recibos' }}
                </p>
                <p class="mt-1 text-xs text-slate-400">
                  Importe medio: {{ formatearMoneda(statsImporteMedioRecibo()) }} / recibo
                </p>
              </div>
            </div>

            <!-- Visualizaciones Interactivas: Desglose por Categoría y por Inmueble -->
            <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <!-- Desglose por Categoría (Ranking con barras horizontales) -->
              <div class="rounded-lg border border-slate-800 bg-slate-900 p-4">
                <div class="mb-3 flex items-center justify-between">
                  <h3 class="text-sm font-medium text-slate-200">Desglose por Categoría (clic para filtrar)</h3>
                  <span class="text-xs text-slate-400">{{ statsDesgloseCategorias().length }} categorías</span>
                </div>
                <div class="max-h-80 space-y-2.5 overflow-y-auto pr-1">
                  @for (item of statsDesgloseCategorias(); track item.key) {
                    <button
                      type="button"
                      (click)="toggleFiltroCategoriaEstadisticas(item.key)"
                      class="w-full rounded-lg border p-2.5 text-left transition-colors"
                      [class.border-emerald-500]="statsCategoriaKey() === item.key"
                      [class.bg-slate-800]="statsCategoriaKey() !== item.key"
                      [class.bg-emerald-950]="statsCategoriaKey() === item.key"
                      [class.border-slate-800]="statsCategoriaKey() !== item.key">
                      <div class="flex items-center justify-between text-xs">
                        <div class="flex items-center gap-2 truncate">
                          <span class="font-medium text-slate-100">{{ item.nombre }}</span>
                          <span class="rounded bg-slate-700 px-1.5 py-0.5 text-[10px] text-slate-300">
                            {{ etiquetaContexto(item.contexto) }}
                          </span>
                        </div>
                        <div class="shrink-0 font-medium text-red-400">
                          -{{ formatearMoneda(item.importe) }}
                          <span class="ml-1 text-slate-400">({{ item.porcentaje.toFixed(1).replace('.', ',') }}%)</span>
                        </div>
                      </div>
                      <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-950">
                        <div
                          class="h-full rounded-full bg-red-400 transition-all"
                          [style.width.%]="item.porcentaje"></div>
                      </div>
                    </button>
                  } @empty {
                    <p class="py-6 text-center text-xs text-slate-400">No hay gastos para mostrar en este filtro</p>
                  }
                </div>
              </div>

              <!-- Desglose por Inmueble -->
              <div class="rounded-lg border border-slate-800 bg-slate-900 p-4">
                <div class="mb-3 flex items-center justify-between">
                  <h3 class="text-sm font-medium text-slate-200">Desglose por Inmueble (clic para filtrar)</h3>
                  <span class="text-xs text-slate-400">{{ statsDesgloseInmuebles().length }} inmuebles con gasto</span>
                </div>
                <div class="max-h-80 space-y-2.5 overflow-y-auto pr-1">
                  @for (inm of statsDesgloseInmuebles(); track inm.inmuebleId) {
                    <button
                      type="button"
                      (click)="toggleFiltroInmuebleEstadisticas(inm.inmuebleId)"
                      class="w-full rounded-lg border p-2.5 text-left transition-colors"
                      [class.border-emerald-500]="statsInmuebleId() === inm.inmuebleId"
                      [class.bg-slate-800]="statsInmuebleId() !== inm.inmuebleId"
                      [class.bg-emerald-950]="statsInmuebleId() === inm.inmuebleId"
                      [class.border-slate-800]="statsInmuebleId() !== inm.inmuebleId">
                      <div class="flex items-center justify-between text-xs">
                        <span class="truncate font-medium text-slate-100">🏠 {{ inm.direccion }}</span>
                        <div class="shrink-0 font-medium text-red-400">
                          -{{ formatearMoneda(inm.importe) }}
                          <span class="ml-1 text-slate-400">({{ inm.porcentaje.toFixed(1).replace('.', ',') }}%)</span>
                        </div>
                      </div>
                      <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-950">
                        <div
                          class="h-full rounded-full bg-amber-400 transition-all"
                          [style.width.%]="inm.porcentaje"></div>
                      </div>
                    </button>
                  } @empty {
                    <p class="py-6 text-center text-xs text-slate-400">
                      No hay gastos asociados a inmuebles en los movimientos filtrados
                    </p>
                  }
                </div>
              </div>
            </div>

            <!-- Evolución Mensual (YYYY-MM) con barras verticales -->
            <div class="rounded-lg border border-slate-800 bg-slate-900 p-4">
              <div class="mb-4 flex items-center justify-between">
                <h3 class="text-sm font-medium text-slate-200">Evolución Mensual de Gastos (YYYY-MM)</h3>
                <span class="text-xs text-slate-400">Detección de picos estacionales (Seguros, IBI, Reparaciones)</span>
              </div>
              @if (statsEvolucionMensual().length > 0) {
                <div class="flex h-48 items-end gap-3 overflow-x-auto pt-6 pb-2">
                  @for (m of statsEvolucionMensual(); track m.mes) {
                    <div
                      class="group flex min-w-[60px] flex-1 flex-col items-center"
                      [title]="m.mes + ': -' + formatearMoneda(m.importe) + ' (' + m.cantidad + ' mov.)'">
                      <span class="mb-1 text-[11px] font-medium text-slate-300 group-hover:text-emerald-300">
                        {{ formatearMoneda(m.importe) }}
                      </span>
                      <div class="flex h-32 w-full items-end justify-center rounded bg-slate-800/60 px-2">
                        <div
                          class="w-full max-w-[36px] rounded-t bg-red-500/80 transition-all group-hover:bg-emerald-400"
                          [style.height.%]="m.alturaPorcentaje < 6 ? 6 : m.alturaPorcentaje"></div>
                      </div>
                      <span class="mt-1.5 text-xs font-medium text-slate-400">{{ m.mes }}</span>
                    </div>
                  }
                </div>
              } @else {
                <p class="py-6 text-center text-xs text-slate-400">Sin datos mensuales para los filtros actuales</p>
              }
            </div>

            <!-- Tabla de Detalle de Movimientos Coincidentes -->
            <div class="rounded-lg border border-slate-800 bg-slate-900">
              <div class="flex items-center justify-between border-b border-slate-800 px-4 py-3">
                <h3 class="text-sm font-medium">Detalle de Gastos Coincidentes</h3>
                <span class="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300">
                  {{ statsGastosFiltrados().length }} {{ statsGastosFiltrados().length === 1 ? 'movimiento' : 'movimientos' }}
                </span>
              </div>
              <div class="max-h-96 overflow-x-auto overflow-y-auto">
                <table class="w-full text-sm">
                  <thead class="sticky top-0 bg-slate-900">
                    <tr class="border-b border-slate-800 text-xs uppercase text-slate-400">
                      <th class="px-4 py-3 text-left">Fecha</th>
                      <th class="px-4 py-3 text-left">Contexto</th>
                      <th class="px-4 py-3 text-left">Inmueble</th>
                      <th class="px-4 py-3 text-left">Categoría</th>
                      <th class="px-4 py-3 text-left">Descripción</th>
                      <th class="px-4 py-3 text-right">Importe</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (g of statsGastosFiltrados(); track g.id) {
                      <tr class="border-b border-slate-800/80 hover:bg-slate-800/40">
                        <td class="px-4 py-2.5 whitespace-nowrap">{{ g.fecha }}</td>
                        <td class="px-4 py-2.5">
                          <span
                            class="rounded-full bg-slate-800 px-2 py-0.5 text-xs"
                            [class.text-emerald-300]="g.contexto === 'REAL_ESTATE'"
                            [class.text-blue-300]="g.contexto === 'HOME'"
                            [class.text-purple-300]="g.contexto === 'PERSONAL'">
                            {{ etiquetaContexto(g.contexto) }}
                          </span>
                        </td>
                        <td class="px-4 py-2.5 text-xs text-slate-300">
                          {{ g.inmuebleId ? statsInmuebleNombre(g.inmuebleId) : '-' }}
                        </td>
                        <td class="px-4 py-2.5 text-xs text-slate-200">
                          {{ statsCategoriaNombre(g.categoriaId, g.contexto) }}
                        </td>
                        <td class="px-4 py-2.5 text-slate-300">{{ g.descripcion || '-' }}</td>
                        <td class="px-4 py-2.5 text-right font-semibold text-red-400 whitespace-nowrap">
                          -{{ formatearMoneda(g.importe) }}
                        </td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="6" class="px-4 py-8 text-center text-slate-400">
                          No se encontraron gastos que coincidan con los filtros seleccionados.
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        } @else {

        <!-- Sección Finanzas (visible en todos los contextos) -->
        <section class="mb-12">
          <h2 class="mb-4 text-xl font-semibold text-emerald-400">Finanzas</h2>
          
          <!-- Wallets del contexto (Principal primero) -->
          <div class="mb-6 space-y-3">
            @for (wallet of wallets(); track wallet.id) {
              <div class="rounded-lg bg-slate-800 p-4">
                <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div class="flex-1">
                    <div class="flex items-center gap-2">
                      <h3 class="font-medium">{{ wallet.nombre }}</h3>
                      @if ($first) {
                        <span class="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-300">Wallet principal</span>
                      }
                    </div>
                    <p class="text-sm text-slate-400">{{ wallet.contexto }}</p>
                    <p class="mt-2 text-2xl font-bold"
                       [class.text-emerald-400]="calcularSaldo(wallet.id) >= 0"
                       [class.text-red-400]="calcularSaldo(wallet.id) < 0">
                      {{ calcularSaldo(wallet.id).toFixed(2) }}€
                    </p>
                    <p class="mt-1 text-xs text-slate-400">
                      Operativo ({{ etiquetaPeriodo() }}): {{ calcularSaldoOperativo(wallet.id).toFixed(2) }}€
                    </p>
                  </div>

                  <!-- Bloques destacados de Ingresos totales y Gastos totales individuales de la wallet en el periodo -->
                  <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 md:min-w-[380px]">
                    <div class="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
                      <p class="text-xs font-medium uppercase tracking-wider text-emerald-300/80">
                        Ingresos totales ({{ etiquetaPeriodo() }})
                      </p>
                      <p class="mt-1 text-2xl font-bold text-emerald-400">
                        +{{ formatearMoneda(ingresosWalletPeriodo(wallet.id)) }}
                      </p>
                    </div>

                    <div class="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3">
                      <p class="text-xs font-medium uppercase tracking-wider text-red-300/80">
                        Gastos totales ({{ etiquetaPeriodo() }})
                      </p>
                      <p class="mt-1 text-2xl font-bold text-red-400">
                        -{{ formatearMoneda(gastosWalletPeriodo(wallet.id)) }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            } @empty {
              <div class="rounded-lg bg-slate-800 p-4 text-sm text-slate-400">
                No hay wallet configurada para este contexto.
              </div>
            }
          </div>

          <!-- Categorías -->
          <div class="mb-6">
            <div class="mb-3 flex items-center justify-between">
              <h3 class="font-medium">Categorías</h3>
              <button
                type="button"
                (click)="mostrarFormCategoria.set(!mostrarFormCategoria())"
                class="rounded bg-slate-700 px-3 py-1 text-xs hover:bg-slate-600">
                {{ mostrarFormCategoria() ? 'Ocultar' : 'Nueva categoría' }}
              </button>
            </div>
            <div class="mb-4 flex flex-wrap gap-2">
              @for (cat of categorias(); track cat.id) {
                <span class="inline-flex items-center gap-2 rounded-full bg-slate-700 px-3 py-1 text-sm"
                      title="Total acumulado de la categoría">
                  {{ cat.nombre }}
                  <span class="rounded-full bg-slate-900 px-2 py-0.5 text-xs"
                        [class.text-emerald-300]="totalCategoria(cat.id) >= 0"
                        [class.text-red-300]="totalCategoria(cat.id) < 0">
                    {{ totalCategoria(cat.id).toFixed(2) }}€
                  </span>
                  <button
                    type="button"
                    (click)="editarCategoria(cat)"
                    title="Editar categoría"
                    class="text-amber-300 hover:text-amber-200 text-xs">
                    ✏️
                  </button>
                  <button
                    type="button"
                    (click)="eliminarCategoria(cat.id)"
                    title="Eliminar categoría"
                    class="text-red-400 hover:text-red-300">
                    ×
                  </button>
                </span>
              }
            </div>
            @if (mostrarFormCategoria()) {
              <form (ngSubmit)="crearCategoria()" class="rounded-lg bg-slate-800 p-4">
                <div class="flex gap-2">
                  <input
                    type="text"
                    [ngModel]="nuevaCategoria().nombre"
                    name="categoriaNombre"
                    (ngModelChange)="actualizarCategoria('nombre', $event)"
                    placeholder="Nombre de categoría"
                    class="flex-1 rounded bg-slate-700 px-3 py-2 text-sm"
                    required />
                  <button
                    type="submit"
                    class="rounded bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400">
                    {{ editandoCategoriaId() ? 'Guardar cambios' : 'Crear' }}
                  </button>
                  @if (editandoCategoriaId()) {
                    <button
                      type="button"
                      (click)="cancelarEdicionCategoria()"
                      class="rounded bg-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-600">
                      Cancelar
                    </button>
                  }
                </div>
              </form>
            }
          </div>

          <!-- Traspaso entre cuentas (mismo o diferente contexto) -->
          <div class="mb-6 rounded-lg bg-slate-800 p-4">
            <h3 class="mb-3 font-medium">Traspasar entre cuentas</h3>
            <form (ngSubmit)="realizarTraspaso()" class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div>
                <label class="mb-1 block text-xs text-slate-400">Wallet origen</label>
                <select
                  [ngModel]="traspaso().walletOrigenId ?? wallets().at(0)?.id"
                  name="walletOrigenId"
                  (ngModelChange)="onWalletOrigenTraspasoChange($event)"
                  class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                  required>
                  @for (w of wallets(); track w.id) {
                    <option [ngValue]="w.id">{{ w.nombre }}</option>
                  }
                </select>
              </div>

              <div>
                <label class="mb-1 block text-xs text-slate-400">Wallet destino</label>
                <select
                  [ngModel]="traspaso().walletDestinoId"
                  name="walletDestinoId"
                  (ngModelChange)="actualizarTraspaso('walletDestinoId', $event)"
                  class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                  required>
                  @for (wDest of walletsDestinoTraspaso(); track wDest.id) {
                    <option [ngValue]="wDest.id">{{ wDest.nombre }} ({{ wDest.contexto }})</option>
                  }
                </select>
              </div>

              <div>
                <label class="mb-1 block text-xs text-slate-400">Importe (€)</label>
                <input
                  type="number"
                  [ngModel]="traspaso().importe"
                  name="importeTraspaso"
                  (ngModelChange)="actualizarTraspaso('importe', $event)"
                  placeholder="0.00"
                  class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                  step="0.01"
                  required
                  min="0.01" />
              </div>

              <div>
                <label class="mb-1 block text-xs text-slate-400">Fecha</label>
                <input
                  type="date"
                  [ngModel]="traspaso().fecha"
                  name="fechaTraspaso"
                  (ngModelChange)="actualizarTraspaso('fecha', $event)"
                  class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                  required />
              </div>

              <div>
                <label class="mb-1 block text-xs text-slate-400">Concepto (opcional)</label>
                <input
                  type="text"
                  [ngModel]="traspaso().descripcion"
                  name="descripcionTraspaso"
                  (ngModelChange)="actualizarTraspaso('descripcion', $event)"
                  placeholder="Descripción"
                  class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white" />
              </div>

              <div class="flex items-end">
                <button
                  type="submit"
                  class="w-full rounded bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-400">
                  Traspasar fondos
                </button>
              </div>
            </form>
          </div>

          <!-- Formulario nueva transacción -->
          <div class="mb-6 rounded-lg bg-slate-800 p-4">
            <h3 class="mb-3 font-medium">Nueva transacción</h3>
            <form (ngSubmit)="crearTransaccion()" class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div>
                <label class="mb-1 block text-xs text-slate-400">Wallet</label>
                <select
                  [ngModel]="nuevaTransaccion().walletId ?? wallets().at(0)?.id"
                  name="txWalletId"
                  (ngModelChange)="actualizarTransaccion('walletId', $event)"
                  class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                  [disabled]="editandoTraspaso()"
                  required>
                  @for (w of wallets(); track w.id) {
                    <option [ngValue]="w.id">{{ w.nombre }}</option>
                  }
                </select>
              </div>

              <div>
                <label class="mb-1 block text-xs text-slate-400">Categoría</label>
                <select
                  [ngModel]="nuevaTransaccion().categoriaId"
                  name="txCategoriaId"
                  (ngModelChange)="actualizarTransaccion('categoriaId', $event)"
                  class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                  [disabled]="editandoTraspaso()"
                  required>
                  <option value="" disabled>Selecciona Categoría...</option>
                  @for (cat of categorias(); track cat.id) {
                    <option [value]="cat.id">{{ cat.nombre }}</option>
                  }
                </select>
              </div>

              <div>
                <label class="mb-1 block text-xs text-slate-400">Tipo</label>
                <select
                  [ngModel]="nuevaTransaccion().tipo"
                  name="txTipo"
                  (ngModelChange)="actualizarTransaccion('tipo', $event)"
                  class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                  [disabled]="editandoTraspaso()"
                  required>
                  <option value="GASTO">Gasto</option>
                  <option value="INGRESO">Ingreso</option>
                </select>
              </div>

              <div>
                <label class="mb-1 block text-xs text-slate-400">Importe (€)</label>
                <input
                  type="number"
                  [ngModel]="nuevaTransaccion().importe"
                  name="txImporte"
                  (ngModelChange)="actualizarTransaccion('importe', $event)"
                  placeholder="0.00"
                  class="w-full rounded bg-slate-700 px-3 py-2 text-sm"
                  step="0.01"
                  required
                  min="0.01" />
              </div>

              <div>
                <label class="mb-1 block text-xs text-slate-400">Fecha</label>
                <input
                  type="date"
                  [ngModel]="nuevaTransaccion().fecha"
                  name="txFecha"
                  (ngModelChange)="actualizarTransaccion('fecha', $event)"
                  class="w-full rounded bg-slate-700 px-3 py-2 text-sm"
                  required />
              </div>

              <div>
                <label class="mb-1 block text-xs text-slate-400">Concepto / Descripción</label>
                <input
                  type="text"
                  [ngModel]="nuevaTransaccion().descripcion"
                  name="txDescripcion"
                  (ngModelChange)="actualizarTransaccion('descripcion', $event)"
                  placeholder="Descripción opcional"
                  class="w-full rounded bg-slate-700 px-3 py-2 text-sm" />
              </div>

              @if (esInmobiliario()) {
                <div>
                  <label class="mb-1 block text-xs text-slate-400">Contrato (opcional)</label>
                  <select
                    [ngModel]="nuevaTransaccion().contratoId ?? ''"
                    name="txContratoId"
                    (ngModelChange)="onContratoSeleccionado($event)"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                    [disabled]="editandoTraspaso()">
                    <option value="">Sin contrato</option>
                    @for (cont of contratos(); track cont.id) {
                      <option [value]="cont.id">
                        {{ inmuebleNombre(cont.inmuebleId) }} — {{ inquilinoNombre(cont.inquilinoId) }} ({{ cont.importeMensual }}€)
                      </option>
                    }
                  </select>
                </div>
                <div>
                  <label class="mb-1 block text-xs text-slate-400">Inmueble (Opcional)</label>
                  <select
                    [ngModel]="nuevaTransaccion().inmuebleId ?? ''"
                    name="txInmuebleId"
                    (ngModelChange)="actualizarTransaccion('inmuebleId', $event)"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                    [disabled]="editandoTraspaso()">
                    <option value="">Sin inmueble</option>
                    @for (inm of inmuebles(); track inm.id) {
                      <option [value]="inm.id">{{ inm.direccion }}</option>
                    }
                  </select>
                </div>
              }

              @if (editandoTraspaso()) {
                <div class="col-span-full rounded bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
                  Editando traspaso vinculado: el importe y la fecha se actualizarán automáticamente en ambos contextos.
                </div>
              }
              <div class="flex items-end gap-2">
                <button
                  type="submit"
                  class="w-full rounded bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400">
                  {{ editandoTransaccionId() ? 'Guardar cambios' : 'Añadir transacción' }}
                </button>
                @if (editandoTransaccionId()) {
                  <button
                    type="button"
                    (click)="cancelarEdicionTransaccion()"
                    class="rounded bg-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-600">
                    Cancelar
                  </button>
                }
              </div>
            </form>
          </div>

          <!-- Transacciones recientes -->
          <div class="rounded-lg bg-slate-800">
            <div class="flex items-center justify-between border-b border-slate-700 px-4 py-3">
              <h3 class="font-medium text-sm">Transacciones ({{ etiquetaPeriodo() }})</h3>
              <span class="rounded-full bg-slate-700 px-2.5 py-0.5 text-xs text-slate-300">
                {{ transaccionesFiltradas().length }} {{ transaccionesFiltradas().length === 1 ? 'movimiento' : 'movimientos' }}
              </span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="border-b border-slate-700">
                    <th class="px-4 py-3 text-left">Fecha</th>
                    <th class="px-4 py-3 text-left">Descripción</th>
                    <th class="px-4 py-3 text-left">Categoría</th>
                    <th class="px-4 py-3 text-right">Importe</th>
                    <th class="px-4 py-3 text-left">Tipo</th>
                    <th class="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  @for (trans of transaccionesFiltradas(); track trans.id) {
                    <tr class="border-b border-slate-700">
                      <td class="px-4 py-3">{{ trans.fecha }}</td>
                      <td class="px-4 py-3">
                        {{ trans.descripcion || '-' }}
                        @if (trans.traspasoParId) {
                          <span class="ml-2 rounded bg-blue-500 px-2 py-0.5 text-xs text-white">Traspaso</span>
                        }
                      </td>
                      <td class="px-4 py-3">{{ categoriaNombre(trans.categoriaId) }}</td>
                      <td class="px-4 py-3 text-right font-medium"
                          [class.text-emerald-400]="trans.tipo === 'INGRESO'"
                          [class.text-red-400]="trans.tipo === 'GASTO'">
                        {{ trans.importe.toFixed(2) }}€
                      </td>
                      <td class="px-4 py-3">
                        <span class="rounded-full px-2 py-1 text-xs"
                              [class.bg-emerald-500]="trans.tipo === 'INGRESO'"
                              [class.bg-red-500]="trans.tipo === 'GASTO'">
                          {{ trans.tipo }}
                        </span>
                      </td>
                      <td class="px-4 py-3 text-right">
                        <button
                          type="button"
                          (click)="trans.id && editarTransaccion(trans)"
                          class="mr-1 rounded bg-amber-500 px-2 py-1 text-xs text-slate-950 hover:bg-amber-400"
                          [title]="esTraspaso(trans) ? 'Editar traspaso (se actualizará en ambos contextos)' : 'Editar transacción'">
                          ✏️
                        </button>
                        <button
                          type="button"
                          (click)="trans.id && eliminarTransaccion(trans.id)"
                          class="rounded bg-red-500 px-2 py-1 text-xs text-white hover:bg-red-400"
                          title="Eliminar transacción">
                          🗑️
                        </button>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="px-4 py-8 text-center text-slate-400">
                        No hay transacciones
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- Sección Inmobiliaria (solo REAL_ESTATE) -->
        @if (esInmobiliario()) {
          <section>
            <h2 class="mb-4 text-xl font-semibold text-emerald-400">Inmobiliaria</h2>

            <!-- Fila superior: Inmuebles e Inquilinos -->
            <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <!-- Inmuebles -->
              <div class="rounded-lg bg-slate-800 p-4">
                <h3 class="mb-3 font-medium">Inmuebles</h3>
                <form (ngSubmit)="crearInmueble()" class="mb-4 space-y-2">
                  <select
                    [ngModel]="nuevoInmueble().tipo"
                    name="inmuebleTipo"
                    (ngModelChange)="actualizarInmueble('tipo', $event)"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                    required>
                    <option value="PISO">Piso</option>
                    <option value="CHALET">Chalet</option>
                    <option value="LOCAL">Local</option>
                    <option value="GARAJE">Garaje</option>
                  </select>
                  <input
                    type="text"
                    [ngModel]="nuevoInmueble().direccion"
                    name="inmuebleDireccion"
                    (ngModelChange)="actualizarInmueble('direccion', $event)"
                    placeholder="Dirección"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm"
                    required />
                  <input
                    type="text"
                    [ngModel]="nuevoInmueble().referencia"
                    name="inmuebleReferencia"
                    (ngModelChange)="actualizarInmueble('referencia', $event)"
                    placeholder="Referencia"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm" />
                  <input
                    type="number"
                    [ngModel]="nuevoInmueble().metros"
                    name="inmuebleMetros"
                    (ngModelChange)="actualizarInmueble('metros', $event)"
                    placeholder="Metros"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm"
                    min="1" />
                  <div class="flex gap-2">
                    <button
                      type="submit"
                      class="flex-1 rounded bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400">
                      {{ editandoInmuebleId() ? 'Guardar cambios' : 'Añadir inmueble' }}
                    </button>
                    @if (editandoInmuebleId()) {
                      <button
                        type="button"
                        (click)="cancelarEdicionInmueble()"
                        class="rounded bg-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-600">
                        Cancelar
                      </button>
                    }
                  </div>
                </form>
                <div class="max-h-72 space-y-2 overflow-y-auto pr-1">
                  @for (inm of inmuebles(); track inm.id) {
                    <div class="rounded bg-slate-700 p-2 text-sm">
                      <div class="flex items-start justify-between">
                        <div class="flex-1">
                          <p class="font-medium">{{ inm.direccion }}</p>
                          <p class="text-xs text-slate-400">{{ inm.tipo }} - {{ inm.metros }}m² @if (inm.referencia) { - {{ inm.referencia }} }</p>
                          <div class="mt-1 flex gap-3 text-xs">
                            <span class="text-emerald-300">+{{ ingresosInmueble(inm.id ?? 0).toFixed(2) }}€</span>
                            <span class="text-red-300">-{{ gastosInmueble(inm.id ?? 0).toFixed(2) }}€</span>
                            <span class="font-medium"
                                  [class.text-emerald-300]="rendimientoInmueble(inm.id ?? 0) >= 0"
                                  [class.text-red-300]="rendimientoInmueble(inm.id ?? 0) < 0">
                              Neto: {{ rendimientoInmueble(inm.id ?? 0).toFixed(2) }}€
                            </span>
                          </div>
                        </div>
                        <div class="flex gap-1">
                          <button
                            type="button"
                            (click)="inm.id && editarInmueble(inm)"
                            class="rounded bg-amber-500 px-2 py-1 text-xs text-slate-950 hover:bg-amber-400"
                            title="Editar inmueble">
                            ✏️
                          </button>
                          <button
                            type="button"
                            (click)="inm.id && eliminarInmueble(inm.id)"
                            class="rounded bg-red-500 px-2 py-1 text-xs text-white hover:bg-red-400"
                            title="Eliminar inmueble">
                            🗑️
                          </button>
                        </div>
                      </div>
                    </div>
                  } @empty {
                    <p class="text-xs text-slate-400">No hay inmuebles</p>
                  }
                </div>
              </div>

              <!-- Inquilinos -->
              <div class="rounded-lg bg-slate-800 p-4">
                <h3 class="mb-3 font-medium">Inquilinos</h3>
                <form (ngSubmit)="crearInquilino()" class="mb-4 space-y-2">
                  <input
                    type="text"
                    [ngModel]="nuevoInquilino().nombre"
                    name="inquilinoNombre"
                    (ngModelChange)="actualizarInquilino('nombre', $event)"
                    placeholder="Nombre"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm"
                    required />
                  <input
                    type="email"
                    [ngModel]="nuevoInquilino().email"
                    name="inquilinoEmail"
                    (ngModelChange)="actualizarInquilino('email', $event)"
                    placeholder="Email"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm" />
                  <input
                    type="tel"
                    [ngModel]="nuevoInquilino().telefono"
                    name="inquilinoTelefono"
                    (ngModelChange)="actualizarInquilino('telefono', $event)"
                    placeholder="Teléfono"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm" />
                  <input
                    type="text"
                    [ngModel]="nuevoInquilino().documento"
                    name="inquilinoDocumento"
                    (ngModelChange)="actualizarInquilino('documento', $event)"
                    placeholder="Documento"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm" />
                  <div class="flex gap-2">
                    <button
                      type="submit"
                      class="flex-1 rounded bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400">
                      {{ editandoInquilinoId() ? 'Guardar cambios' : 'Añadir inquilino' }}
                    </button>
                    @if (editandoInquilinoId()) {
                      <button
                        type="button"
                        (click)="cancelarEdicionInquilino()"
                        class="rounded bg-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-600">
                        Cancelar
                      </button>
                    }
                  </div>
                </form>
                <div class="max-h-72 space-y-1.5 overflow-y-auto pr-1">
                  @for (inq of inquilinos(); track inq.id) {
                    <div class="rounded bg-slate-700 px-3 py-2 text-sm">
                      <div class="flex items-center justify-between gap-2">
                        <p class="font-medium truncate">{{ inq.nombre }}</p>
                        <div class="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            (click)="inq.id && toggleDetalleInquilino(inq.id)"
                            class="rounded bg-slate-600 px-2 py-1 text-xs text-slate-200 hover:bg-slate-500"
                            [attr.aria-expanded]="inq.id ? inquilinoExpandido(inq.id) : false"
                            title="Ver u ocultar datos del inquilino">
                            {{ inq.id && inquilinoExpandido(inq.id) ? '🔼 Ocultar' : '👁️ Ver más' }}
                          </button>
                          <button
                            type="button"
                            (click)="inq.id && editarInquilino(inq)"
                            class="rounded bg-amber-500 px-2 py-1 text-xs text-slate-950 hover:bg-amber-400"
                            title="Editar inquilino">
                            ✏️
                          </button>
                          <button
                            type="button"
                            (click)="inq.id && eliminarInquilino(inq.id)"
                            class="rounded bg-red-500 px-2 py-1 text-xs text-white hover:bg-red-400"
                            title="Eliminar inquilino">
                            🗑️
                          </button>
                        </div>
                      </div>
                      @if (inq.id && inquilinoExpandido(inq.id)) {
                        <div class="mt-2 border-t border-slate-600/80 pt-2 text-xs text-slate-300 space-y-0.5">
                          <p><span class="text-slate-400">Documento:</span> {{ inq.documento || 'No especificado' }}</p>
                          <p><span class="text-slate-400">Teléfono:</span> {{ inq.telefono || 'No especificado' }}</p>
                          <p><span class="text-slate-400">Email:</span> {{ inq.email || 'No especificado' }}</p>
                        </div>
                      }
                    </div>
                  } @empty {
                    <p class="text-xs text-slate-400">No hay inquilinos</p>
                  }
                </div>
              </div>
            </div>

            <!-- Bloque inferior amplio: Contratos (debajo de Inmuebles e Inquilinos) -->
            <div class="mt-6 rounded-lg bg-slate-800 p-4">
              <div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div class="flex items-center gap-2">
                  <h3 class="font-medium">Contratos</h3>
                  <span class="rounded-full bg-slate-700 px-2.5 py-0.5 text-xs text-slate-300">
                    {{ contratosFiltrados().length }} de {{ contratos().length }}
                  </span>
                </div>

                <!-- Filtros de Contratos: por Inmueble y por Estado (Vigentes / Todos) -->
                <div class="flex flex-wrap items-center gap-2">
                  <select
                    name="filtroContratoInmueble"
                    [ngModel]="filtroContratoInmuebleId()"
                    (ngModelChange)="cambiarFiltroContratoInmueble($event)"
                    aria-label="Filtrar contratos por inmueble"
                    class="rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100">
                    <option [value]="0">Todos los inmuebles</option>
                    @for (inm of inmuebles(); track inm.id) {
                      <option [value]="inm.id">{{ inm.direccion }}</option>
                    }
                  </select>

                  <select
                    name="filtroContratoEstado"
                    [ngModel]="filtroContratoEstado()"
                    (ngModelChange)="filtroContratoEstado.set($event)"
                    aria-label="Filtrar contratos por estado"
                    class="rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-100">
                    <option value="TODOS">Todos los estados</option>
                    <option value="VIGENTES">Vigentes</option>
                  </select>
                </div>
              </div>

              <form (ngSubmit)="crearContrato()" class="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3 lg:grid-cols-7">
                <div>
                  <label class="mb-1 block text-xs text-slate-400">Inmueble</label>
                  <select
                    [ngModel]="nuevoContrato().inmuebleId ?? 0"
                    name="contratoInmuebleId"
                    (ngModelChange)="actualizarContrato('inmuebleId', $event)"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                    required>
                    <option [value]="0">Selecciona inmueble...</option>
                    @for (inm of inmuebles(); track inm.id) {
                      <option [value]="inm.id">{{ inm.direccion }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="mb-1 block text-xs text-slate-400">Inquilino</label>
                  <select
                    [ngModel]="nuevoContrato().inquilinoId ?? 0"
                    name="contratoInquilinoId"
                    (ngModelChange)="actualizarContrato('inquilinoId', $event)"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                    required>
                    <option [value]="0">Selecciona inquilino...</option>
                    @for (inq of inquilinos(); track inq.id) {
                      <option [value]="inq.id">{{ inq.nombre }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="mb-1 block text-xs text-slate-400">Fecha inicio</label>
                  <input
                    type="date"
                    [ngModel]="nuevoContrato().fechaInicio"
                    name="contratoFechaInicio"
                    (ngModelChange)="actualizarContrato('fechaInicio', $event)"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm"
                    required />
                </div>
                <div>
                  <label class="mb-1 block text-xs text-slate-400">Fecha fin (opcional)</label>
                  <input
                    type="date"
                    [ngModel]="nuevoContrato().fechaFin ?? ''"
                    name="contratoFechaFin"
                    (ngModelChange)="actualizarContrato('fechaFin', $event)"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label class="mb-1 block text-xs text-slate-400">Importe (€)</label>
                  <input
                    type="number"
                    [ngModel]="nuevoContrato().importeMensual ?? ''"
                    name="contratoImporteMensual"
                    (ngModelChange)="actualizarContrato('importeMensual', $event)"
                    placeholder="Importe"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm"
                    step="0.01"
                    required
                    min="0.01" />
                </div>
                <div>
                  <label class="mb-1 block text-xs text-slate-400">Fianza (€)</label>
                  <input
                    type="number"
                    [ngModel]="nuevoContrato().fianza ?? 0"
                    name="contratoFianza"
                    (ngModelChange)="actualizarContrato('fianza', $event)"
                    placeholder="Fianza"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm"
                    step="0.01"
                    min="0" />
                </div>
                <div>
                  <label class="mb-1 block text-xs text-slate-400">Periodicidad</label>
                  <select
                    [ngModel]="nuevoContrato().periodicidad ?? 'MENSUAL'"
                    name="contratoPeriodicidad"
                    (ngModelChange)="actualizarContrato('periodicidad', $event)"
                    class="w-full rounded bg-slate-700 px-3 py-2 text-sm text-white"
                    required>
                    <option value="MENSUAL">Mensual</option>
                    <option value="BIMESTRAL">Bimestral</option>
                  </select>
                </div>

                @if (errorContrato()) {
                  <div class="col-span-full rounded bg-red-500/15 border border-red-500/40 px-3 py-2 text-xs text-red-300">
                    {{ errorContrato() }}
                  </div>
                }

                <div class="col-span-full flex justify-end gap-2">
                  <button
                    type="submit"
                    [disabled]="guardandoContrato()"
                    class="rounded bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
                    {{ guardandoContrato() ? 'Guardando...' : (editandoContratoId() ? 'Guardar cambios' : 'Añadir contrato') }}
                  </button>
                  @if (editandoContratoId()) {
                    <button
                      type="button"
                      (click)="cancelarEdicionContrato()"
                      class="rounded bg-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-600">
                      Cancelar
                    </button>
                  }
                </div>
              </form>

              <!-- Listado scrollable de tarjetas de contrato compactas -->
              <div class="max-h-96 overflow-y-auto pr-1">
                <div class="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  @for (cont of contratosFiltrados(); track cont.id) {
                    <div class="rounded bg-slate-700 p-2.5 text-sm">
                      <div class="flex items-start justify-between gap-2">
                        <div class="flex-1 min-w-0">
                          <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <p class="font-medium">{{ cont.importeMensual }}€/{{ cont.periodicidad === 'BIMESTRAL' ? 'bimestre' : 'mes' }}</p>
                            @if (cont.periodicidad === 'BIMESTRAL') {
                              <span class="rounded bg-blue-500/20 border border-blue-500/40 px-1.5 py-0.5 text-[11px] font-medium text-blue-300">
                                Bimestral
                              </span>
                            }
                            <span class="text-xs text-slate-400">· Fianza: {{ cont.fianza }}€</span>
                            <span class="text-xs text-slate-400">· {{ cont.fechaInicio }} @if (cont.fechaFin) { → {{ cont.fechaFin }} } @else { → Indefinido }</span>
                          </div>
                          <p class="mt-0.5 truncate text-xs text-slate-300">
                            🏠 {{ inmuebleNombre(cont.inmuebleId) }} <span class="text-slate-500">|</span> 👤 {{ inquilinoNombre(cont.inquilinoId) }}
                          </p>
                          <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
                            @switch (estadoContrato(cont)) {
                              @case ('FINALIZADO') {
                                <span class="inline-block rounded-full bg-slate-600 px-2 py-0.5 text-xs text-slate-300">
                                  CONTRATO FINALIZADO
                                </span>
                              }
                              @case ('NO_INICIADO') {
                                <span class="inline-block rounded-full bg-slate-600/60 px-2 py-0.5 text-xs text-slate-300">
                                  AÚN NO INICIADO ({{ mesReferenciaCobro() }})
                                </span>
                              }
                              @case ('COBRADO') {
                                <span class="inline-block rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-300">
                                  🟢 COBRADO ESTE MES ({{ mesReferenciaCobro() }})
                                </span>
                              }
                              @case ('CUBIERTO_BIMESTRAL') {
                                <span class="inline-block rounded-full bg-blue-500/20 border border-blue-500/40 px-2 py-0.5 text-xs text-blue-300">
                                  🔵 CUBIERTO POR PAGO BIMESTRAL
                                </span>
                              }
                              @case ('PENDIENTE') {
                                <span class="inline-block rounded-full bg-amber-500/20 px-2 py-0.5 text-xs text-amber-300">
                                  PENDIENTE DE COBRO ({{ mesReferenciaCobro() }})
                                </span>
                                @if (cont.id) {
                                  <button
                                    type="button"
                                    (click)="cobrarMes(cont)"
                                    class="rounded bg-emerald-500 px-2 py-0.5 text-xs font-medium text-slate-950 hover:bg-emerald-400">
                                    Cobrar mes (+{{ cont.importeMensual }} €)
                                  </button>
                                }
                              }
                            }
                            @if (cont.id && estadoContrato(cont) !== 'FINALIZADO') {
                              <button
                                type="button"
                                (click)="finalizarContrato(cont)"
                                class="rounded border border-slate-500 bg-slate-800 px-2 py-0.5 text-xs text-slate-200 hover:bg-slate-600"
                                title="Finalizar contrato con fecha de hoy">
                                🚪 Finalizar contrato
                              </button>
                            }
                          </div>
                        </div>
                        <div class="flex shrink-0 gap-1">
                          <button
                            type="button"
                            (click)="cont.id && editarContrato(cont)"
                            class="rounded bg-amber-500 px-2 py-1 text-xs text-slate-950 hover:bg-amber-400"
                            title="Editar contrato">
                            ✏️
                          </button>
                          <button
                            type="button"
                            (click)="cont.id && eliminarContrato(cont.id)"
                            class="rounded bg-red-500 px-2 py-1 text-xs text-white hover:bg-red-400"
                            title="Eliminar contrato">
                            🗑️
                          </button>
                        </div>
                      </div>
                    </div>
                  } @empty {
                    <p class="col-span-full py-4 text-center text-xs text-slate-400">No hay contratos que coincidan con el filtro seleccionado</p>
                  }
                </div>
              </div>
            </div>
          </section>
        }
        }
      </div>
      }
    </main>
  `,
  imports: [FormsModule],
})
export class AppComponent {
  private readonly context = inject(ContextService);
  private readonly finanzasService = inject(FinanzasService);
  private readonly inmobiliariaService = inject(InmobiliariaService);

  readonly contexto = this.context.contexto;
  readonly esInmobiliario = this.context.esInmobiliario;
  readonly opciones: { id: ContextoId; etiqueta: string }[] = [
    { id: 'REAL_ESTATE', etiqueta: 'Cartera' },
    { id: 'HOME', etiqueta: 'Casa' },
    { id: 'PERSONAL', etiqueta: 'Personal' },
  ];

  // Vista Estadísticas y Análisis de Gastos
  readonly vistaEstadisticas = signal<boolean>(false);
  readonly statsScope = signal<'ACTUAL' | 'REAL_ESTATE' | 'HOME' | 'GLOBAL'>('GLOBAL');
  readonly statsInmuebleId = signal<number>(0);
  readonly statsCategoriaKey = signal<string>('TODAS');
  readonly statsBusqueda = signal<string>('');

  readonly statsTransacciones = signal<Transaccion[]>([]);
  readonly statsCategorias = signal<Categoria[]>([]);
  readonly statsInmuebles = signal<Inmueble[]>([]);

  readonly chipsBusquedaRapida: { etiqueta: string; query: string }[] = [
    { etiqueta: '🛡️ Todos los seguros', query: 'segur' },
    { etiqueta: '⚡ Suministros (Luz/Agua/Gas)', query: 'suministro, luz, agua, gas, telefono' },
    { etiqueta: '🏢 Comunidad e IBI', query: 'comunidad, ibi, basura' },
    { etiqueta: '🔧 Reparaciones', query: 'reparacion' },
    { etiqueta: '🏦 Hipotecas', query: 'hipoteca' },
  ];

  readonly titulo = computed(() => {
    if (this.vistaEstadisticas()) {
      return 'Estadísticas y Análisis de Gastos';
    }
    switch (this.contexto()) {
      case 'REAL_ESTATE':
        return 'Comunidad de bienes';
      case 'HOME':
        return 'Economía de casa';
      case 'PERSONAL':
        return 'Economía personal';
    }
  });

  readonly descripcion = computed(() => {
    if (this.vistaEstadisticas()) {
      return 'Análisis transversal de gastos de Cartera, Casa y consolidado Global.';
    }
    switch (this.contexto()) {
      case 'REAL_ESTATE':
        return 'Inmuebles, contratos y movimientos de la cartera.';
      case 'HOME':
        return 'Ingresos y gastos de la cuenta conjunta.';
      case 'PERSONAL':
        return 'Ocio y gastos personales.';
    }
  });

  readonly contextosDestino = computed(() => {
    const actual = this.contexto();
    return this.opciones.filter((op) => op.id !== actual);
  });

  // Seguridad por PIN / Clave Maestra
  readonly bloqueado = signal<boolean>(!this.tienePinInicial());
  readonly pinAccesoInput = signal<string>('');
  readonly errorPin = signal<string>('');
  readonly mostrarFormCambioClave = signal<boolean>(false);
  readonly passwordActualInput = signal<string>('');
  readonly passwordNuevaInput = signal<string>('');
  readonly mensajeCambioClave = signal<string>('');

  // Filtro de periodo temporal global
  readonly modoPeriodo = signal<'MENSUAL' | 'ANUAL' | 'HISTORICO'>('MENSUAL');
  readonly filtroMes = signal<string>(new Date().toISOString().slice(0, 7));
  readonly filtroAnio = signal<string>(String(new Date().getFullYear()));

  readonly aniosDisponibles = computed(() => {
    const base = new Set<string>(['2025', '2026', '2027', String(new Date().getFullYear())]);
    for (const t of this.transacciones()) {
      if (t.fecha && t.fecha.length >= 4) {
        base.add(t.fecha.slice(0, 4));
      }
    }
    for (const t of this.statsTransacciones()) {
      if (t.fecha && t.fecha.length >= 4) {
        base.add(t.fecha.slice(0, 4));
      }
    }
    return Array.from(base).sort();
  });

  readonly transaccionesFiltradas = computed(() => {
    const todas = this.transacciones();
    const modo = this.modoPeriodo();
    if (modo === 'MENSUAL') {
      const mes = this.filtroMes();
      return mes ? todas.filter((t) => t.fecha.startsWith(mes)) : todas;
    }
    if (modo === 'ANUAL') {
      const anio = this.filtroAnio();
      return anio ? todas.filter((t) => t.fecha.startsWith(anio)) : todas;
    }
    return todas;
  });

  readonly ingresosTotalesPeriodo = computed(() => {
    return this.transaccionesFiltradas()
      .filter((t) => t.tipo === 'INGRESO')
      .reduce((acc, t) => acc + Number(t.importe || 0), 0);
  });

  readonly gastosTotalesPeriodo = computed(() => {
    return this.transaccionesFiltradas()
      .filter((t) => t.tipo === 'GASTO')
      .reduce((acc, t) => acc + Number(t.importe || 0), 0);
  });

  ingresosWalletPeriodo(walletId: number): number {
    return this.transaccionesFiltradas()
      .filter((t) => t.walletId === walletId && t.tipo === 'INGRESO')
      .reduce((acc, t) => acc + Number(t.importe || 0), 0);
  }

  gastosWalletPeriodo(walletId: number): number {
    return this.transaccionesFiltradas()
      .filter((t) => t.walletId === walletId && t.tipo === 'GASTO')
      .reduce((acc, t) => acc + Number(t.importe || 0), 0);
  }

  formatearMoneda(importe: number): string {
    return `${Number(importe || 0).toFixed(2).replace('.', ',')} €`;
  }

  readonly etiquetaPeriodo = computed(() => {
    const modo = this.modoPeriodo();
    if (modo === 'MENSUAL') return this.filtroMes() || 'Mensual';
    if (modo === 'ANUAL') return `Año ${this.filtroAnio()}`;
    return 'Histórico';
  });

  readonly mesReferenciaCobro = computed(() => {
    if (this.modoPeriodo() === 'MENSUAL' && this.filtroMes()) {
      return this.filtroMes();
    }
    const ahora = new Date();
    return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}`;
  });

  calcularMesAnterior(mesYYYYMM: string): string {
    const partes = (mesYYYYMM || '').split('-');
    if (partes.length < 2) return '';
    let anio = Number(partes[0]);
    let mes = Number(partes[1]);
    if (!anio || !mes) return '';
    mes -= 1;
    if (mes < 1) {
      mes = 12;
      anio -= 1;
    }
    return `${anio}-${String(mes).padStart(2, '0')}`;
  }

  // Finanzas
  readonly wallets = signal<Wallet[]>([]);
  readonly todasWallets = signal<Wallet[]>([]);
  readonly categorias = signal<Categoria[]>([]);
  readonly transacciones = signal<Transaccion[]>([]);
  readonly transaccionesMesAnterior = signal<Transaccion[]>([]);
  readonly nuevaTransaccion = signal<Partial<Transaccion>>({
    tipo: 'GASTO',
    fecha: new Date().toISOString().split('T')[0],
    importe: 0,
    ocrProcesado: false,
  });
  readonly nuevaWallet = signal<Partial<Wallet>>({});
  readonly nuevaCategoria = signal<Partial<Categoria>>({});
  readonly mostrarFormCategoria = signal(false);
  readonly traspaso = signal<{
    walletOrigenId?: number;
    walletDestinoId?: number;
    contextoDestino?: ContextoId;
    importe?: number;
    fecha: string;
    descripcion?: string;
  }>({
    fecha: new Date().toISOString().split('T')[0],
  });

  readonly walletsDestinoTraspaso = computed(() => {
    const origenId = Number(this.traspaso().walletOrigenId ?? this.wallets()[0]?.id ?? 0);
    const todas = this.todasWallets().length > 0 ? this.todasWallets() : this.wallets();
    return todas.filter((w) => w.id !== origenId);
  });

  // Inmobiliaria
  readonly inmuebles = signal<Inmueble[]>([]);
  readonly inquilinos = signal<Inquilino[]>([]);
  readonly contratos = signal<Contrato[]>([]);
  readonly nuevoInmueble = signal<Partial<Inmueble>>({ tipo: 'PISO' });
  readonly nuevoInquilino = signal<Partial<Inquilino>>({});
  readonly nuevoContrato = signal<Partial<Contrato>>({
    inmuebleId: 0,
    inquilinoId: 0,
    fechaInicio: new Date().toISOString().split('T')[0],
    fianza: 0,
    periodicidad: 'MENSUAL',
  });
  readonly guardandoContrato = signal<boolean>(false);
  readonly errorContrato = signal<string>('');

  // Filtros de contratos y detalle plegable de inquilinos
  readonly filtroContratoInmuebleId = signal<number>(0);
  readonly filtroContratoEstado = signal<'TODOS' | 'VIGENTES'>('TODOS');
  readonly inquilinosExpandidos = signal<Set<number>>(new Set());

  readonly contratosFiltrados = computed(() => {
    const inmuebleId = Number(this.filtroContratoInmuebleId());
    const estadoFiltro = this.filtroContratoEstado();
    return this.contratos().filter((cont) => {
      if (inmuebleId > 0 && Number(cont.inmuebleId) !== inmuebleId) {
        return false;
      }
      if (estadoFiltro === 'VIGENTES' && this.estadoContrato(cont) === 'FINALIZADO') {
        return false;
      }
      return true;
    });
  });

  // Modo edición (IDs en edición o null)
  readonly editandoCategoriaId = signal<number | null>(null);
  readonly editandoTransaccionId = signal<number | null>(null);
  readonly editandoInmuebleId = signal<number | null>(null);
  readonly editandoInquilinoId = signal<number | null>(null);
  readonly editandoContratoId = signal<number | null>(null);
  readonly errorIntegridadUI = signal<string>('');
  readonly errorInquilino = signal<string>('');

  readonly editandoTraspaso = computed(() => {
    const id = this.editandoTransaccionId();
    if (!id) return false;
    return this.transacciones().some((t) => t.id === id && !!t.traspasoParId);
  });

  esTraspaso(trans: Transaccion): boolean {
    return !!trans.traspasoParId;
  }

  constructor() {
    effect(() => {
      this.context.contexto();
      this.modoPeriodo();
      this.filtroMes();
      this.filtroAnio();
      this.vistaEstadisticas();
      if (!this.bloqueado()) {
        this.cargarDatos();
      }
    }, { allowSignalWrites: true });
  }

  ngOnInit(): void {
    if (!this.bloqueado()) {
      this.cargarDatos();
    }
  }

  private tienePinInicial(): boolean {
    try {
      const guardado = localStorage.getItem(PIN_STORAGE_KEY);
      return !!guardado && guardado.trim().length > 0;
    } catch {
      return false;
    }
  }

  desbloquear(): void {
    const pin = this.pinAccesoInput().trim();
    if (!pin) return;
    try {
      localStorage.setItem(PIN_STORAGE_KEY, pin);
    } catch {
      // Continuar
    }
    this.finanzasService.getWallets().subscribe({
      next: (data) => {
        this.errorPin.set('');
        this.pinAccesoInput.set('');
        this.bloqueado.set(false);
        this.wallets.set(this.ordenarWalletsPrioridadPrincipal(data));
        this.cargarDatos();
      },
      error: (err) => {
        try {
          localStorage.removeItem(PIN_STORAGE_KEY);
        } catch {
          // Ignorar
        }
        this.bloqueado.set(true);
        this.errorPin.set(err?.error?.error || 'PIN de acceso inválido o ausente');
      },
    });
  }

  bloquearSesion(): void {
    try {
      localStorage.removeItem(PIN_STORAGE_KEY);
    } catch {
      // Ignorar
    }
    this.pinAccesoInput.set('');
    this.errorPin.set('');
    this.mostrarFormCambioClave.set(false);
    this.bloqueado.set(true);
  }

  cambiarClaveAcceso(): void {
    const actual = this.passwordActualInput().trim();
    const nueva = this.passwordNuevaInput().trim();
    if (!actual || nueva.length < 4) return;

    this.finanzasService.cambiarPassword(actual, nueva).subscribe({
      next: () => {
        try {
          localStorage.setItem(PIN_STORAGE_KEY, nueva);
        } catch {
          // Ignorar
        }
        this.passwordActualInput.set('');
        this.passwordNuevaInput.set('');
        this.mensajeCambioClave.set('Contraseña actualizada y cifrada con BCrypt correctamente.');
        setTimeout(() => {
          this.mostrarFormCambioClave.set(false);
          this.mensajeCambioClave.set('');
        }, 1200);
      },
      error: (err) => {
        this.mensajeCambioClave.set(err?.error?.message || err?.error?.error || 'Error al cambiar la clave');
      },
    });
  }

  private manejarErrorAuth(err: any): void {
    if (err?.status === 401) {
      try {
        localStorage.removeItem(PIN_STORAGE_KEY);
      } catch {
        // Ignorar
      }
      this.bloqueado.set(true);
      this.errorPin.set(err?.error?.error || 'PIN de acceso inválido o ausente');
    }
  }

  cambiar(contexto: ContextoId): void {
    this.vistaEstadisticas.set(false);
    this.context.cambiar(contexto);
  }

  abrirEstadisticas(): void {
    this.vistaEstadisticas.set(true);
    this.cargarDatosEstadisticas();
  }

  etiquetaContexto(ctx: string): string {
    switch (ctx) {
      case 'REAL_ESTATE':
        return 'Cartera';
      case 'HOME':
        return 'Casa';
      case 'PERSONAL':
        return 'Personal';
      default:
        return ctx;
    }
  }

  private normalizarTextoBusqueda(texto: string): string {
    return (texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  readonly statsContextosActivos = computed<ContextoId[]>(() => {
    const scope = this.statsScope();
    if (scope === 'REAL_ESTATE') return ['REAL_ESTATE'];
    if (scope === 'HOME') return ['HOME'];
    if (scope === 'GLOBAL') return ['REAL_ESTATE', 'HOME'];
    return [this.contexto()];
  });

  readonly statsIncluyeInmobiliario = computed(() => {
    return this.statsContextosActivos().includes('REAL_ESTATE');
  });

  readonly statsInmueblesDisponibles = computed(() => {
    const lista = this.statsInmuebles().length > 0 ? this.statsInmuebles() : this.inmuebles();
    return lista;
  });

  readonly statsCategoriasDisponibles = computed(() => {
    const contextos = new Set(this.statsContextosActivos());
    const todas = this.statsCategorias().length > 0 ? this.statsCategorias() : this.categorias();
    return todas
      .filter((c) => contextos.has(c.contexto as ContextoId) && c.nombre !== 'Traspaso Interno')
      .map((c) => ({
        key: `${c.contexto}:${c.id}`,
        id: c.id,
        nombre: c.nombre,
        contexto: c.contexto,
        etiqueta: contextos.size > 1 ? `${c.nombre} (${this.etiquetaContexto(c.contexto)})` : c.nombre,
      }))
      .sort((a, b) => a.etiqueta.localeCompare(b.etiqueta));
  });

  statsCategoriaNombre(categoriaId: number, contexto?: string): string {
    const todas = this.statsCategorias().length > 0 ? this.statsCategorias() : this.categorias();
    const encontrada = todas.find((c) => c.id === categoriaId && (!contexto || c.contexto === contexto))
      || todas.find((c) => c.id === categoriaId);
    return encontrada?.nombre || '-';
  }

  statsInmuebleNombre(inmuebleId: number): string {
    const lista = this.statsInmueblesDisponibles();
    return lista.find((i) => i.id === inmuebleId)?.direccion || 'Inmueble #' + inmuebleId;
  }

  statsWalletNombre(walletId: number): string {
    const todas = this.todasWallets().length > 0 ? this.todasWallets() : this.wallets();
    return todas.find((w) => w.id === walletId)?.nombre || '';
  }

  private filtrarPorPeriodoActivo(lista: Transaccion[]): Transaccion[] {
    const modo = this.modoPeriodo();
    if (modo === 'MENSUAL') {
      const mes = this.filtroMes();
      return mes ? lista.filter((t) => t.fecha.startsWith(mes)) : lista;
    }
    if (modo === 'ANUAL') {
      const anio = this.filtroAnio();
      return anio ? lista.filter((t) => t.fecha.startsWith(anio)) : lista;
    }
    return lista;
  }

  readonly statsGastosBaseAlcance = computed(() => {
    const contextos = new Set(this.statsContextosActivos());
    const fuente = this.statsTransacciones().length > 0 ? this.statsTransacciones() : this.transacciones();
    const delPeriodo = this.filtrarPorPeriodoActivo(fuente);
    return delPeriodo.filter((t) => {
      if (t.tipo !== 'GASTO') return false;
      if (!contextos.has(t.contexto as ContextoId)) return false;
      const nombreCat = this.statsCategoriaNombre(t.categoriaId, t.contexto);
      if (nombreCat === 'Traspaso Interno' || !!t.traspasoParId) return false;
      return true;
    });
  });

  readonly statsGastosFiltrados = computed(() => {
    const base = this.statsGastosBaseAlcance();
    const inmuebleId = Number(this.statsInmuebleId());
    const catKey = this.statsCategoriaKey();
    const queryRaw = this.statsBusqueda();
    const terminos = queryRaw
      .split(',')
      .map((term) => this.normalizarTextoBusqueda(term))
      .filter((term) => term.length > 0);

    return base
      .filter((t) => {
        if (this.statsIncluyeInmobiliario() && inmuebleId > 0) {
          if (Number(t.inmuebleId) !== inmuebleId) return false;
        }
        if (catKey && catKey !== 'TODAS') {
          if (`${t.contexto}:${t.categoriaId}` !== catKey) return false;
        }
        if (terminos.length > 0) {
          const desc = this.normalizarTextoBusqueda(t.descripcion || '');
          const cat = this.normalizarTextoBusqueda(this.statsCategoriaNombre(t.categoriaId, t.contexto));
          const inm = t.inmuebleId ? this.normalizarTextoBusqueda(this.statsInmuebleNombre(t.inmuebleId)) : '';
          const wal = this.normalizarTextoBusqueda(this.statsWalletNombre(t.walletId));
          const textoCompleto = `${desc} ${cat} ${inm} ${wal}`;
          const coincideAlguno = terminos.some((term) => textoCompleto.includes(term));
          if (!coincideAlguno) return false;
        }
        return true;
      })
      .sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  });

  readonly statsGastoTotalAlcance = computed(() => {
    return this.statsGastosBaseAlcance().reduce((acc, t) => acc + Number(t.importe || 0), 0);
  });

  readonly statsGastoFiltradoTotal = computed(() => {
    return this.statsGastosFiltrados().reduce((acc, t) => acc + Number(t.importe || 0), 0);
  });

  readonly statsPesoPorcentaje = computed(() => {
    const totalAlcance = this.statsGastoTotalAlcance();
    if (totalAlcance <= 0) return 0;
    return (this.statsGastoFiltradoTotal() / totalAlcance) * 100;
  });

  readonly statsNumeroMesesEvaluados = computed(() => {
    const meses = new Set<string>();
    for (const g of this.statsGastosFiltrados()) {
      if (g.fecha && g.fecha.length >= 7) {
        meses.add(g.fecha.slice(0, 7));
      }
    }
    return Math.max(1, meses.size);
  });

  readonly statsMediaMensual = computed(() => {
    const total = this.statsGastoFiltradoTotal();
    if (total <= 0) return 0;
    return total / this.statsNumeroMesesEvaluados();
  });

  readonly statsImporteMedioRecibo = computed(() => {
    const lista = this.statsGastosFiltrados();
    if (lista.length === 0) return 0;
    return this.statsGastoFiltradoTotal() / lista.length;
  });

  readonly statsDesgloseCategorias = computed(() => {
    const totalFiltrado = this.statsGastoFiltradoTotal();
    const mapa = new Map<string, { key: string; id: number; nombre: string; contexto: string; importe: number }>();

    for (const g of this.statsGastosFiltrados()) {
      const key = `${g.contexto}:${g.categoriaId}`;
      const actual = mapa.get(key);
      if (actual) {
        actual.importe += Number(g.importe || 0);
      } else {
        mapa.set(key, {
          key,
          id: g.categoriaId,
          nombre: this.statsCategoriaNombre(g.categoriaId, g.contexto),
          contexto: g.contexto,
          importe: Number(g.importe || 0),
        });
      }
    }

    return Array.from(mapa.values())
      .sort((a, b) => b.importe - a.importe)
      .map((item) => ({
        ...item,
        porcentaje: totalFiltrado > 0 ? (item.importe / totalFiltrado) * 100 : 0,
      }));
  });

  readonly statsDesgloseInmuebles = computed(() => {
    const totalFiltrado = this.statsGastoFiltradoTotal();
    const mapa = new Map<number, { inmuebleId: number; direccion: string; importe: number }>();

    for (const g of this.statsGastosFiltrados()) {
      if (!g.inmuebleId) continue;
      const id = Number(g.inmuebleId);
      const actual = mapa.get(id);
      if (actual) {
        actual.importe += Number(g.importe || 0);
      } else {
        mapa.set(id, {
          inmuebleId: id,
          direccion: this.statsInmuebleNombre(id),
          importe: Number(g.importe || 0),
        });
      }
    }

    return Array.from(mapa.values())
      .sort((a, b) => b.importe - a.importe)
      .map((item) => ({
        ...item,
        porcentaje: totalFiltrado > 0 ? (item.importe / totalFiltrado) * 100 : 0,
      }));
  });

  readonly statsEvolucionMensual = computed(() => {
    const mapa = new Map<string, { mes: string; importe: number; cantidad: number }>();
    for (const g of this.statsGastosFiltrados()) {
      if (!g.fecha || g.fecha.length < 7) continue;
      const mes = g.fecha.slice(0, 7);
      const actual = mapa.get(mes);
      if (actual) {
        actual.importe += Number(g.importe || 0);
        actual.cantidad += 1;
      } else {
        mapa.set(mes, {
          mes,
          importe: Number(g.importe || 0),
          cantidad: 1,
        });
      }
    }

    const ordenado = Array.from(mapa.values()).sort((a, b) => a.mes.localeCompare(b.mes));
    const maxImporte = ordenado.reduce((max, item) => (item.importe > max ? item.importe : max), 0);

    return ordenado.map((item) => ({
      ...item,
      alturaPorcentaje: maxImporte > 0 ? (item.importe / maxImporte) * 100 : 0,
    }));
  });

  tienenFiltrosEstadisticasActivos(): boolean {
    return (
      this.statsInmuebleId() > 0 ||
      this.statsCategoriaKey() !== 'TODAS' ||
      this.statsBusqueda().trim().length > 0
    );
  }

  limpiarFiltrosEstadisticas(): void {
    this.statsInmuebleId.set(0);
    this.statsCategoriaKey.set('TODAS');
    this.statsBusqueda.set('');
  }

  aplicarChipEstadisticas(query: string): void {
    if (this.statsBusqueda() === query) {
      this.statsBusqueda.set('');
    } else {
      this.statsBusqueda.set(query);
    }
  }

  cambiarStatsScope(nuevoScope: 'ACTUAL' | 'REAL_ESTATE' | 'HOME' | 'GLOBAL'): void {
    this.statsScope.set(nuevoScope);
    this.statsCategoriaKey.set('TODAS');
    if (!this.statsIncluyeInmobiliario()) {
      this.statsInmuebleId.set(0);
    }
  }

  cambiarStatsInmueble(valor: any): void {
    this.statsInmuebleId.set(Number(valor) || 0);
  }

  toggleFiltroCategoriaEstadisticas(key: string): void {
    this.statsCategoriaKey.set(this.statsCategoriaKey() === key ? 'TODAS' : key);
  }

  toggleFiltroInmuebleEstadisticas(inmuebleId: number): void {
    this.statsInmuebleId.set(this.statsInmuebleId() === inmuebleId ? 0 : inmuebleId);
  }

  private cargarDatosEstadisticas(): void {
    if (this.bloqueado()) return;
    const filtro = this.obtenerFiltroPeriodo();
    forkJoin({
      txRealEstate: this.finanzasService.getTransacciones(filtro, 'REAL_ESTATE'),
      txHome: this.finanzasService.getTransacciones(filtro, 'HOME'),
      txPersonal: this.finanzasService.getTransacciones(filtro, 'PERSONAL'),
      catRealEstate: this.finanzasService.getCategorias('REAL_ESTATE'),
      catHome: this.finanzasService.getCategorias('HOME'),
      catPersonal: this.finanzasService.getCategorias('PERSONAL'),
      inmRealEstate: this.inmobiliariaService.getInmuebles('REAL_ESTATE'),
    }).subscribe({
      next: (res) => {
        this.statsTransacciones.set([
          ...res.txRealEstate,
          ...res.txHome,
          ...res.txPersonal,
        ]);
        this.statsCategorias.set([
          ...res.catRealEstate,
          ...res.catHome,
          ...res.catPersonal,
        ]);
        this.statsInmuebles.set(res.inmRealEstate);
      },
      error: (err) => this.manejarErrorAuth(err),
    });
  }

  private obtenerFiltroPeriodo(): { mes?: string; anio?: string | number } | undefined {
    const modo = this.modoPeriodo();
    if (modo === 'MENSUAL' && this.filtroMes()) {
      return { mes: this.filtroMes() };
    }
    if (modo === 'ANUAL' && this.filtroAnio()) {
      return { anio: this.filtroAnio() };
    }
    return undefined;
  }

  private ordenarWalletsPrioridadPrincipal(lista: Wallet[]): Wallet[] {
    return [...lista].sort((a, b) => {
      const aAhorro = (a.nombre || '').toLowerCase().includes('ahorro') ? 1 : 0;
      const bAhorro = (b.nombre || '').toLowerCase().includes('ahorro') ? 1 : 0;
      if (aAhorro !== bAhorro) {
        return aAhorro - bAhorro;
      }
      return (a.id ?? 0) - (b.id ?? 0);
    });
  }

  private cargarWallets(): void {
    if (this.bloqueado()) return;
    this.finanzasService.getWallets().subscribe({
      next: (data) => {
        const ordenadas = this.ordenarWalletsPrioridadPrincipal(data);
        this.wallets.set(ordenadas);
        if (ordenadas.length > 0) {
          const principalId = ordenadas[0].id;
          const actualTxWalletId = Number(this.nuevaTransaccion().walletId);
          if (!this.editandoTransaccionId() || !ordenadas.some((w) => w.id === actualTxWalletId)) {
            this.actualizarTransaccion('walletId', principalId);
          }
          const actualOrigenId = Number(this.traspaso().walletOrigenId);
          if (!actualOrigenId || !ordenadas.some((w) => w.id === actualOrigenId)) {
            this.actualizarTraspaso('walletOrigenId', principalId);
          }
        }
        this.asegurarWalletDestinoPorDefecto();
      },
      error: (err) => this.manejarErrorAuth(err),
    });
    this.finanzasService.getTodasWallets().subscribe({
      next: (todas) => {
        this.todasWallets.set(this.ordenarWalletsPrioridadPrincipal(todas));
        this.asegurarWalletDestinoPorDefecto();
      },
      error: () => {
        // Fallback si aún no está disponible
      },
    });
  }

  private asegurarWalletDestinoPorDefecto(): void {
    const destinos = this.walletsDestinoTraspaso();
    const actualDestinoId = Number(this.traspaso().walletDestinoId);
    if (destinos.length > 0 && (!actualDestinoId || !destinos.some((w) => w.id === actualDestinoId))) {
      this.actualizarTraspaso('walletDestinoId', destinos[0].id);
    }
  }

  onWalletOrigenTraspasoChange(valor: any): void {
    const nuevoOrigenId = Number(valor);
    this.actualizarTraspaso('walletOrigenId', nuevoOrigenId);
    this.asegurarWalletDestinoPorDefecto();
  }

  private cargarDatos(): void {
    if (this.bloqueado()) return;

    this.cargarWallets();
    this.finanzasService.getCategorias().subscribe({
      next: (data) => {
        this.categorias.set(data);
        const actualCatId = Number(this.nuevaTransaccion().categoriaId);
        if (data.length > 0 && (!actualCatId || !data.some((c) => c.id === actualCatId))) {
          this.actualizarTransaccion('categoriaId', data[0].id);
        }
      },
      error: (err) => this.manejarErrorAuth(err),
    });
    this.finanzasService.getTransacciones(this.obtenerFiltroPeriodo()).subscribe({
      next: (data) => this.transacciones.set(data),
      error: (err) => this.manejarErrorAuth(err),
    });
    const mesAnterior = this.calcularMesAnterior(this.mesReferenciaCobro());
    if (mesAnterior) {
      this.finanzasService.getTransacciones({ mes: mesAnterior }).subscribe({
        next: (data) => this.transaccionesMesAnterior.set(data),
        error: () => this.transaccionesMesAnterior.set([]),
      });
    } else {
      this.transaccionesMesAnterior.set([]);
    }

    if (this.esInmobiliario()) {
      this.inmobiliariaService.getInmuebles().subscribe({
        next: (data) => {
          this.inmuebles.set(data);
          if (!this.editandoContratoId() && data.length === 1 && (!this.nuevoContrato().inmuebleId || Number(this.nuevoContrato().inmuebleId) <= 0)) {
            this.actualizarContrato('inmuebleId', data[0].id);
          }
        },
        error: (err) => this.manejarErrorAuth(err),
      });
      this.inmobiliariaService.getInquilinos().subscribe({
        next: (data) => {
          this.inquilinos.set(data);
          if (!this.editandoContratoId() && data.length === 1 && (!this.nuevoContrato().inquilinoId || Number(this.nuevoContrato().inquilinoId) <= 0)) {
            this.actualizarContrato('inquilinoId', data[0].id);
          }
        },
        error: (err) => this.manejarErrorAuth(err),
      });
      this.inmobiliariaService.getContratos().subscribe({
        next: (data) => this.contratos.set(data),
        error: (err) => this.manejarErrorAuth(err),
      });
    } else {
      this.inmuebles.set([]);
      this.inquilinos.set([]);
      this.contratos.set([]);
    }

    this.cargarDatosEstadisticas();
  }

  // Finanzas
  actualizarTransaccion(campo: keyof Transaccion, valor: any): void {
    const normalizado =
      campo === 'walletId' || campo === 'categoriaId' || campo === 'inmuebleId' || campo === 'contratoId'
        ? (valor === '' || valor === null || valor === undefined ? undefined : Number(valor))
        : valor;
    this.nuevaTransaccion.update((t) => ({ ...t, [campo]: normalizado }));
  }

  onContratoSeleccionado(valor: any): void {
    const id = valor === '' || valor === null ? null : Number(valor);
    this.nuevaTransaccion.update((t) => ({ ...t, contratoId: id ?? undefined }));
    if (id) {
      const contrato = this.contratos().find((c) => c.id === id);
      if (contrato) {
        this.nuevaTransaccion.update((t) => ({
          ...t,
          inmuebleId: contrato.inmuebleId,
          importe: Number(contrato.importeMensual),
        }));
      }
    }
  }

  editarTransaccion(trans: Transaccion): void {
    this.nuevaTransaccion.set({
      ...trans,
      contratoId: trans.contratoId ?? undefined,
    });
    this.editandoTransaccionId.set(trans.id ?? null);
    this.mostrarFormCategoria.set(false);
  }

  cancelarEdicionTransaccion(): void {
    this.editandoTransaccionId.set(null);
    this.nuevaTransaccion.set({
      walletId: this.wallets()[0]?.id,
      categoriaId: this.categorias()[0]?.id,
      tipo: 'GASTO',
      fecha: new Date().toISOString().split('T')[0],
      importe: 0,
      ocrProcesado: false,
    });
  }

  crearTransaccion(): void {
    const trans = this.nuevaTransaccion();
    const walletId = Number(trans.walletId || this.wallets()[0]?.id);
    const categoriaId = Number(trans.categoriaId);
    if (!walletId || !categoriaId || !trans.importe || !trans.fecha) return;

    const payload: Record<string, unknown> = {
      importe: trans.importe,
      tipo: trans.tipo,
      fecha: trans.fecha,
      descripcion: trans.descripcion,
      contexto: this.contexto(),
      wallet: { id: walletId },
      categoria: { id: categoriaId },
      inmueble: trans.inmuebleId ? { id: trans.inmuebleId } : null,
      contrato: trans.contratoId ? { id: trans.contratoId } : null,
      urlComprobante: trans.urlComprobante,
      ocrProcesado: false,
    };

    const editId = this.editandoTransaccionId();
    console.log(editId ? `Enviando actualización transacción ID ${editId}:` : 'Enviando datos:', payload);
    const peticion = editId
      ? this.finanzasService.actualizarTransaccion(editId, payload)
      : this.finanzasService.createTransaccion(payload);

    peticion.subscribe({
      next: (res) => {
        console.log('Respuesta recibida:', res);
        this.editandoTransaccionId.set(null);
        this.nuevaTransaccion.set({
          walletId: this.wallets()[0]?.id,
          categoriaId: this.categorias()[0]?.id,
          tipo: 'GASTO',
          fecha: new Date().toISOString().split('T')[0],
          importe: 0,
          ocrProcesado: false,
        });
        this.cargarWallets();
        this.cargarDatos();
      },
      error: (err) => console.error(editId ? 'Error al actualizar transacción:' : 'Error al crear transacción:', err),
    });
  }

  categoriaNombre(id: number): string {
    return this.categorias().find((c) => c.id === id)?.nombre || '-';
  }

  inmuebleNombre(id: number): string {
    return this.inmuebles().find((i) => i.id === id)?.direccion || 'Desconocido';
  }

  inquilinoNombre(id: number): string {
    return this.inquilinos().find((i) => i.id === id)?.nombre || 'Desconocido';
  }

  calcularSaldo(walletId: number): number {
    const wallet = this.wallets().find((w) => w.id === walletId);
    if (wallet && wallet.saldoActual !== undefined && wallet.saldoActual !== null) {
      return Number(wallet.saldoActual);
    }
    return this.transacciones()
      .filter((t) => t.walletId === walletId)
      .reduce((acc, t) => {
        return acc + (t.tipo === 'INGRESO' ? t.importe : -t.importe);
      }, 0);
  }

  private escaparCeldaCSV(valor: unknown, esImporteNumerico = false): string {
    if (valor === null || valor === undefined) {
      return '""';
    }
    let texto = String(valor);
    if (!esImporteNumerico && texto.length > 0 && ['=', '+', '-', '@', '\t', '\r'].includes(texto[0])) {
      texto = `'${texto}`;
    }
    const escapado = texto.replace(/"/g, '""');
    return `"${escapado}"`;
  }

  exportarCSV(): void {
    const c = (val: unknown, esImporte = false) => this.escaparCeldaCSV(val, esImporte);
    const filaCSV = (celdas: string[]) => celdas.join(';');

    const lineas: string[] = [];
    lineas.push(filaCSV([
      c('Fecha'),
      c('Tipo'),
      c('Categoría'),
      c('Importe'),
      c('Inmueble'),
      c('Contrato'),
      c('Descripción'),
    ]));

    for (const t of this.transaccionesFiltradas()) {
      const cat = this.categoriaNombre(t.categoriaId);
      const inm = t.inmuebleId ? this.inmuebleNombre(t.inmuebleId) : '-';
      const cont = t.contratoId ? `Contrato #${t.contratoId}` : '-';
      const imp = `${t.tipo === 'GASTO' ? '-' : ''}${t.importe.toFixed(2)} €`;
      const desc = t.descripcion || '-';
      lineas.push(filaCSV([
        c(t.fecha),
        c(t.tipo),
        c(cat),
        c(imp, true),
        c(inm),
        c(cont),
        c(desc),
      ]));
    }

    if (this.esInmobiliario() && this.inmuebles().length > 0) {
      lineas.push('');
      lineas.push(filaCSV([
        c(`Resumen Rentabilidad por Inmueble (${this.etiquetaPeriodo()})`),
        c('Ingresos (€)'),
        c('Gastos (€)'),
        c('Neto (€)'),
      ]));
      for (const inm of this.inmuebles()) {
        const id = inm.id ?? 0;
        const ing = `+${this.ingresosInmueble(id).toFixed(2)} €`;
        const gas = `-${this.gastosInmueble(id).toFixed(2)} €`;
        const net = `${this.rendimientoInmueble(id).toFixed(2)} €`;
        lineas.push(filaCSV([
          c(inm.direccion),
          c(ing, true),
          c(gas, true),
          c(net, true),
        ]));
      }
    }

    const contenido = '\uFEFF' + lineas.join('\r\n');
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    const periodoSafe = this.etiquetaPeriodo().replace(/[^a-zA-Z0-9_-]/g, '_');
    enlace.href = url;
    enlace.download = `movimientos_${this.contexto()}_${periodoSafe}.csv`;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    URL.revokeObjectURL(url);
  }

  calcularSaldoOperativo(walletId: number): number {
    return this.transaccionesFiltradas()
      .filter((t) => t.walletId === walletId)
      .filter((t) => {
        const cat = this.categorias().find((c) => c.id === t.categoriaId);
        return cat?.nombre !== 'Traspaso Interno';
      })
      .reduce((acc, t) => {
        return acc + (t.tipo === 'INGRESO' ? t.importe : -t.importe);
      }, 0);
  }

  totalCategoria(categoriaId: number): number {
    return this.transaccionesFiltradas()
      .filter((t) => t.categoriaId === categoriaId)
      .reduce((acc, t) => acc + (t.tipo === 'INGRESO' ? t.importe : -t.importe), 0);
  }

  private transaccionesInmueble(inmuebleId: number) {
    return this.transaccionesFiltradas().filter((t) => t.inmuebleId === inmuebleId);
  }

  ingresosInmueble(inmuebleId: number): number {
    return this.transaccionesInmueble(inmuebleId)
      .filter((t) => t.tipo === 'INGRESO')
      .reduce((acc, t) => acc + t.importe, 0);
  }

  gastosInmueble(inmuebleId: number): number {
    return this.transaccionesInmueble(inmuebleId)
      .filter((t) => t.tipo === 'GASTO')
      .reduce((acc, t) => acc + t.importe, 0);
  }

  rendimientoInmueble(inmuebleId: number): number {
    return this.ingresosInmueble(inmuebleId) - this.gastosInmueble(inmuebleId);
  }

  contratoCobradoEsteMes(contrato: Contrato): boolean {
    if (!contrato.id) return false;
    const prefijo = this.mesReferenciaCobro();
    return this.transacciones().some(
      (t) => t.tipo === 'INGRESO' && t.contratoId === contrato.id && t.fecha.startsWith(prefijo)
    );
  }

  contratoCubiertoPorPagoBimestral(contrato: Contrato): boolean {
    if (!contrato.id || (contrato.periodicidad ?? 'MENSUAL') !== 'BIMESTRAL') {
      return false;
    }
    const mesAnterior = this.calcularMesAnterior(this.mesReferenciaCobro());
    if (!mesAnterior) return false;
    const tieneEnListaActual = this.transacciones().some(
      (t) => t.tipo === 'INGRESO' && t.contratoId === contrato.id && t.fecha.startsWith(mesAnterior)
    );
    if (tieneEnListaActual) return true;
    return this.transaccionesMesAnterior().some(
      (t) => t.tipo === 'INGRESO' && t.contratoId === contrato.id && t.fecha.startsWith(mesAnterior)
    );
  }

  estadoContrato(contrato: Contrato): 'FINALIZADO' | 'NO_INICIADO' | 'COBRADO' | 'CUBIERTO_BIMESTRAL' | 'PENDIENTE' {
    const mesConsulta = this.mesReferenciaCobro();
    const hoy = new Date().toISOString().split('T')[0];

    if (contrato.fechaFin && contrato.fechaFin.trim().length >= 7) {
      const fechaFin = contrato.fechaFin.trim();
      const mesFin = fechaFin.slice(0, 7);
      if (mesConsulta > mesFin || (fechaFin.length >= 10 && fechaFin <= hoy && mesConsulta >= mesFin)) {
        return 'FINALIZADO';
      }
    }

    if (contrato.fechaInicio && contrato.fechaInicio.trim().length >= 7) {
      const mesInicio = contrato.fechaInicio.slice(0, 7);
      if (mesConsulta < mesInicio) {
        return 'NO_INICIADO';
      }
    }

    if (this.contratoCobradoEsteMes(contrato)) {
      return 'COBRADO';
    }

    if (this.contratoCubiertoPorPagoBimestral(contrato)) {
      return 'CUBIERTO_BIMESTRAL';
    }

    return 'PENDIENTE';
  }

  cambiarFiltroContratoInmueble(valor: any): void {
    this.filtroContratoInmuebleId.set(Number(valor) || 0);
  }

  inquilinoExpandido(id: number): boolean {
    return this.inquilinosExpandidos().has(id);
  }

  toggleDetalleInquilino(id: number): void {
    this.inquilinosExpandidos.update((actual) => {
      const copia = new Set(actual);
      if (copia.has(id)) {
        copia.delete(id);
      } else {
        copia.add(id);
      }
      return copia;
    });
  }

  finalizarContrato(contrato: Contrato): void {
    if (!contrato.id) return;
    const direccion = this.inmuebleNombre(contrato.inmuebleId);
    const inquilino = this.inquilinoNombre(contrato.inquilinoId);
    if (!confirm(`¿Seguro que deseas finalizar el contrato de ${inquilino} en "${direccion}" con fecha de hoy?`)) {
      return;
    }

    const hoy = new Date().toISOString().split('T')[0];
    const fechaInicio = (contrato.fechaInicio || hoy).trim();
    const fechaFin = hoy < fechaInicio ? fechaInicio : hoy;

    const payload: Record<string, unknown> = {
      inmueble: { id: Number(contrato.inmuebleId) },
      inquilino: { id: Number(contrato.inquilinoId) },
      fechaInicio,
      fechaFin,
      importeMensual: Number(contrato.importeMensual),
      fianza: Number(contrato.fianza) || 0,
      periodicidad: contrato.periodicidad ?? 'MENSUAL',
      contexto: this.contexto(),
    };

    this.inmobiliariaService.actualizarContrato(contrato.id, payload).subscribe({
      next: () => {
        this.errorContrato.set('');
        this.cargarDatos();
      },
      error: (err) => {
        console.error('Error al finalizar contrato:', err);
        this.errorContrato.set(err?.error?.message || 'No se pudo finalizar el contrato.');
      },
    });
  }

  cobrarMes(contrato: Contrato): void {
    const walletId = this.wallets()[0]?.id;
    if (!walletId || !contrato.id) return;

    const categoria =
      this.categorias().find((c) => c.nombre.toLowerCase() === 'alquiler mensual') ||
      this.categorias()[0];
    if (!categoria) {
      console.error('No hay categorías disponibles para registrar el cobro');
      return;
    }

    const ahora = new Date();
    const mesActual = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}`;
    const hoy = ahora.toISOString().split('T')[0];
    const mesRef = this.mesReferenciaCobro();
    const fechaCobro =
      this.modoPeriodo() === 'MENSUAL' && mesRef !== mesActual ? `${mesRef}-01` : hoy;

    const payload: Record<string, unknown> = {
      importe: Number(contrato.importeMensual),
      tipo: 'INGRESO',
      fecha: fechaCobro,
      descripcion: `Alquiler ${(contrato.periodicidad ?? 'MENSUAL') === 'BIMESTRAL' ? 'bimestral' : 'mensual'} (${mesRef}) - ${this.inquilinoNombre(contrato.inquilinoId)} (${this.inmuebleNombre(contrato.inmuebleId)})`,
      contexto: this.contexto(),
      wallet: { id: walletId },
      categoria: { id: categoria.id },
      inmueble: { id: contrato.inmuebleId },
      contrato: { id: contrato.id },
      ocrProcesado: false,
    };

    console.log('Enviando cobro de contrato:', payload);
    this.finanzasService.createTransaccion(payload).subscribe({
      next: (res) => {
        console.log('Respuesta recibida:', res);
        this.cargarWallets();
        this.cargarDatos();
      },
      error: (err) => console.error('Error al cobrar mes del contrato:', err),
    });
  }

  actualizarTraspaso(campo: string, valor: any): void {
    const normalizado =
      campo === 'walletOrigenId' || campo === 'walletDestinoId' ? Number(valor) : valor;
    this.traspaso.update((t) => ({ ...t, [campo]: normalizado }));
  }

  realizarTraspaso(): void {
    const traspaso = this.traspaso();
    const walletOrigenId = Number(traspaso.walletOrigenId || this.wallets()[0]?.id);
    const walletDestinoId = Number(traspaso.walletDestinoId || this.walletsDestinoTraspaso()[0]?.id);
    if (!walletOrigenId || !walletDestinoId || walletOrigenId === walletDestinoId || !traspaso.importe || !traspaso.fecha) return;

    const walletDestino = (this.todasWallets().length > 0 ? this.todasWallets() : this.wallets()).find(
      (w) => w.id === walletDestinoId
    );

    const payload = {
      walletOrigenId,
      walletDestinoId,
      contextoDestino: walletDestino?.contexto as ContextoId | undefined,
      importe: Number(traspaso.importe),
      fecha: traspaso.fecha,
      descripcion: traspaso.descripcion,
    };

    console.log('Enviando traspaso:', payload);
    this.finanzasService.realizarTraspaso(payload).subscribe({
      next: () => {
        console.log('Respuesta recibida: traspaso completado');
        this.traspaso.set({
          walletOrigenId: this.wallets()[0]?.id,
          walletDestinoId: undefined,
          fecha: new Date().toISOString().split('T')[0],
        });
        this.asegurarWalletDestinoPorDefecto();
        this.cargarWallets();
        this.cargarDatos();
      },
      error: (err) => console.error('Error al realizar traspaso:', err),
    });
  }

  eliminarWallet(id: number): void {
    console.log('Eliminando wallet ID:', id);
    if (confirm('¿Estás seguro de eliminar esta wallet?')) {
      this.finanzasService.deleteWallet(id).subscribe({
        next: () => {
          console.log('Wallet eliminada:', id);
          this.cargarDatos();
        },
        error: (err) => console.error('Error al eliminar wallet:', err),
      });
    }
  }

  eliminarCategoria(id: number): void {
    console.log('Eliminando categoría ID:', id);
    if (confirm('¿Estás seguro de eliminar esta categoría?')) {
      this.finanzasService.deleteCategoria(id).subscribe({
        next: () => {
          console.log('Categoría eliminada:', id);
          this.errorIntegridadUI.set('');
          this.cargarDatos();
        },
        error: (err) => {
          console.error('Error al eliminar categoría:', err);
          this.errorIntegridadUI.set(
            err?.error?.message || 'No se puede eliminar la categoría porque tiene transacciones asociadas (409 Conflict).'
          );
        },
      });
    }
  }

  eliminarTransaccion(id: number): void {
    console.log('Eliminando transacción ID:', id);
    if (confirm('¿Estás seguro de eliminar esta transacción? Si es un traspaso, se eliminará también la transacción espejo.')) {
      this.finanzasService.deleteTransaccion(id).subscribe({
        next: () => {
          console.log('Transacción eliminada:', id);
          this.errorIntegridadUI.set('');
          this.cargarWallets();
          this.cargarDatos();
        },
        error: (err) => console.error('Error al eliminar transacción:', err),
      });
    }
  }

  eliminarInmueble(id: number): void {
    console.log('Eliminando inmueble ID:', id);
    if (confirm('¿Estás seguro de eliminar este inmueble?')) {
      this.inmobiliariaService.deleteInmueble(id).subscribe({
        next: () => {
          console.log('Inmueble eliminado:', id);
          this.errorIntegridadUI.set('');
          this.cargarDatos();
        },
        error: (err) => {
          console.error('Error al eliminar inmueble:', err);
          this.errorIntegridadUI.set(
            err?.error?.message || 'No se puede eliminar el inmueble porque tiene contratos o transacciones asociados (409 Conflict).'
          );
        },
      });
    }
  }

  eliminarInquilino(id: number): void {
    console.log('Eliminando inquilino ID:', id);
    if (confirm('¿Estás seguro de eliminar este inquilino?')) {
      this.inmobiliariaService.deleteInquilino(id).subscribe({
        next: () => {
          console.log('Inquilino eliminado:', id);
          this.errorIntegridadUI.set('');
          this.cargarDatos();
        },
        error: (err) => {
          console.error('Error al eliminar inquilino:', err);
          this.errorIntegridadUI.set(
            err?.error?.message || 'No se puede eliminar el inquilino porque tiene contratos asociados (409 Conflict).'
          );
        },
      });
    }
  }

  eliminarContrato(id: number): void {
    console.log('Eliminando contrato ID:', id);
    if (confirm('¿Estás seguro de eliminar este contrato?')) {
      this.inmobiliariaService.deleteContrato(id).subscribe({
        next: () => {
          console.log('Contrato eliminado:', id);
          this.errorIntegridadUI.set('');
          this.cargarDatos();
        },
        error: (err) => {
          console.error('Error al eliminar contrato:', err);
          this.errorIntegridadUI.set(
            err?.error?.message || 'No se puede eliminar el contrato porque tiene transacciones asociadas (409 Conflict).'
          );
        },
      });
    }
  }

  actualizarWallet(campo: keyof Wallet, valor: any): void {
    this.nuevaWallet.update((w) => ({ ...w, [campo]: valor }));
  }

  crearWallet(): void {
    const wallet = this.nuevaWallet();
    if (!wallet.nombre) return;

    const payload: Record<string, unknown> = {
      nombre: wallet.nombre!,
      contexto: this.contexto(),
    };

    console.log('Enviando datos:', payload);
    this.finanzasService.createWallet(payload).subscribe({
      next: (res) => {
        console.log('Respuesta recibida:', res);
        this.cargarDatos();
        this.nuevaWallet.set({});
      },
      error: (err) => console.error('Error al crear wallet:', err),
    });
  }

  actualizarCategoria(campo: keyof Categoria, valor: any): void {
    this.nuevaCategoria.update((c) => ({ ...c, [campo]: valor }));
  }

  editarCategoria(cat: Categoria): void {
    this.nuevaCategoria.set({ ...cat });
    this.editandoCategoriaId.set(cat.id);
    this.mostrarFormCategoria.set(true);
  }

  cancelarEdicionCategoria(): void {
    this.editandoCategoriaId.set(null);
    this.nuevaCategoria.set({});
    this.mostrarFormCategoria.set(false);
  }

  crearCategoria(): void {
    const cat = this.nuevaCategoria();
    if (!cat.nombre) return;

    const payload: Record<string, unknown> = {
      nombre: cat.nombre!,
      contexto: this.contexto(),
    };

    const editId = this.editandoCategoriaId();
    const peticion = editId
      ? this.finanzasService.actualizarCategoria(editId, payload)
      : this.finanzasService.createCategoria(payload);

    console.log('Enviando datos categoría:', payload);
    peticion.subscribe({
      next: (res) => {
        console.log('Respuesta recibida:', res);
        this.editandoCategoriaId.set(null);
        this.cargarDatos();
        this.nuevaCategoria.set({});
        this.mostrarFormCategoria.set(false);
      },
      error: (err) => {
        console.error('Error al guardar categoría:', err);
        this.errorIntegridadUI.set(err?.error?.message || 'Error al guardar categoría (posible nombre duplicado 409).');
      },
    });
  }

  // Inmobiliaria
  actualizarInmueble(campo: keyof Inmueble, valor: any): void {
    this.nuevoInmueble.update((i) => ({ ...i, [campo]: valor }));
  }

  editarInmueble(inm: Inmueble): void {
    this.nuevoInmueble.set({ ...inm });
    this.editandoInmuebleId.set(inm.id ?? null);
  }

  cancelarEdicionInmueble(): void {
    this.editandoInmuebleId.set(null);
    this.nuevoInmueble.set({ tipo: 'PISO' });
  }

  crearInmueble(): void {
    const inm = this.nuevoInmueble();
    if (!inm.tipo || !inm.direccion) return;

    const payload: Record<string, unknown> = {
      tipo: inm.tipo,
      direccion: inm.direccion!,
      referencia: inm.referencia,
      metros: inm.metros,
      contexto: this.contexto(),
    };

    const editId = this.editandoInmuebleId();
    console.log(editId ? `Enviando actualización inmueble ID ${editId}:` : 'Enviando datos:', payload);
    const peticion = editId
      ? this.inmobiliariaService.actualizarInmueble(editId, payload)
      : this.inmobiliariaService.createInmueble(payload);

    peticion.subscribe({
      next: (res) => {
        console.log('Respuesta recibida:', res);
        this.editandoInmuebleId.set(null);
        this.cargarDatos();
        this.nuevoInmueble.set({ tipo: 'PISO' });
      },
      error: (err) => console.error(editId ? 'Error al actualizar inmueble:' : 'Error al crear inmueble:', err),
    });
  }

  actualizarInquilino(campo: keyof Inquilino, valor: any): void {
    this.nuevoInquilino.update((i) => ({ ...i, [campo]: valor }));
  }

  editarInquilino(inq: Inquilino): void {
    this.nuevoInquilino.set({ ...inq });
    this.editandoInquilinoId.set(inq.id ?? null);
  }

  cancelarEdicionInquilino(): void {
    this.editandoInquilinoId.set(null);
    this.nuevoInquilino.set({});
  }

  crearInquilino(): void {
    const inq = this.nuevoInquilino();
    if (!inq.nombre) return;

    const payload: Record<string, unknown> = {
      nombre: inq.nombre!,
      email: inq.email,
      telefono: inq.telefono,
      documento: inq.documento,
      contexto: this.contexto(),
    };

    const editId = this.editandoInquilinoId();
    console.log(editId ? `Enviando actualización inquilino ID ${editId}:` : 'Enviando datos:', payload);
    const peticion = editId
      ? this.inmobiliariaService.actualizarInquilino(editId, payload)
      : this.inmobiliariaService.createInquilino(payload);

    peticion.subscribe({
      next: (res) => {
        console.log('Respuesta recibida:', res);
        this.editandoInquilinoId.set(null);
        this.errorIntegridadUI.set('');
        this.cargarDatos();
        this.nuevoInquilino.set({});
      },
      error: (err) => {
        console.error(editId ? 'Error al actualizar inquilino:' : 'Error al crear inquilino:', err);
        this.errorIntegridadUI.set(
          err?.error?.message || 'Ya existe un inquilino con ese documento en este contexto (409 Conflict).'
        );
      },
    });
  }

  actualizarContrato(campo: keyof Contrato, valor: any): void {
    const normalizado =
      campo === 'inmuebleId' || campo === 'inquilinoId' ? Number(valor) : valor;
    this.nuevoContrato.update((c) => ({ ...c, [campo]: normalizado }));
    if (this.errorContrato()) {
      this.errorContrato.set('');
    }
  }

  private resetFormularioContrato(): void {
    const unicoInmuebleId = this.inmuebles().length === 1 ? (this.inmuebles()[0].id ?? 0) : 0;
    const unicoInquilinoId = this.inquilinos().length === 1 ? (this.inquilinos()[0].id ?? 0) : 0;
    this.nuevoContrato.set({
      inmuebleId: unicoInmuebleId,
      inquilinoId: unicoInquilinoId,
      fechaInicio: new Date().toISOString().split('T')[0],
      fechaFin: undefined,
      importeMensual: undefined,
      fianza: 0,
      periodicidad: 'MENSUAL',
    });
  }

  editarContrato(cont: Contrato): void {
    this.errorContrato.set('');
    this.nuevoContrato.set({
      inmuebleId: Number(cont.inmuebleId),
      inquilinoId: Number(cont.inquilinoId),
      fechaInicio: cont.fechaInicio,
      fechaFin: cont.fechaFin,
      importeMensual: cont.importeMensual,
      fianza: cont.fianza,
      periodicidad: cont.periodicidad ?? 'MENSUAL',
    });
    this.editandoContratoId.set(cont.id ?? null);
  }

  cancelarEdicionContrato(): void {
    this.editandoContratoId.set(null);
    this.errorContrato.set('');
    this.resetFormularioContrato();
  }

  crearContrato(): void {
    if (this.guardandoContrato()) return;

    const cont = this.nuevoContrato();
    const inmuebleId = Number(cont.inmuebleId || (this.inmuebles().length === 1 ? this.inmuebles()[0].id : 0));
    const inquilinoId = Number(cont.inquilinoId || (this.inquilinos().length === 1 ? this.inquilinos()[0].id : 0));
    const fechaInicio = (cont.fechaInicio || '').trim();
    const fechaFin = cont.fechaFin && cont.fechaFin.trim().length > 0 ? cont.fechaFin.trim() : null;
    const importeMensual = Number(cont.importeMensual);

    if (!inmuebleId || inmuebleId <= 0) {
      this.errorContrato.set('Debes seleccionar un inmueble válido de la lista.');
      return;
    }
    if (!inquilinoId || inquilinoId <= 0) {
      this.errorContrato.set('Debes seleccionar un inquilino válido de la lista.');
      return;
    }
    if (!fechaInicio) {
      this.errorContrato.set('La fecha de inicio del contrato es obligatoria.');
      return;
    }
    if (fechaFin && fechaFin < fechaInicio) {
      this.errorContrato.set('La fecha de fin no puede ser anterior a la fecha de inicio.');
      return;
    }
    if (!importeMensual || importeMensual <= 0) {
      this.errorContrato.set('El importe mensual debe ser mayor que 0 €.');
      return;
    }

    this.errorContrato.set('');
    this.guardandoContrato.set(true);

    const payload: Record<string, unknown> = {
      inmueble: { id: inmuebleId },
      inquilino: { id: inquilinoId },
      fechaInicio,
      fechaFin,
      importeMensual,
      fianza: Number(cont.fianza) || 0,
      periodicidad: cont.periodicidad ?? 'MENSUAL',
      contexto: this.contexto(),
    };

    const editId = this.editandoContratoId();
    console.log(editId ? `Enviando actualización contrato ID ${editId}:` : 'Enviando datos:', payload);
    const peticion = editId
      ? this.inmobiliariaService.actualizarContrato(editId, payload)
      : this.inmobiliariaService.createContrato(payload);

    peticion.subscribe({
      next: (res) => {
        console.log('Respuesta recibida:', res);
        this.guardandoContrato.set(false);
        this.editandoContratoId.set(null);
        this.errorContrato.set('');
        this.resetFormularioContrato();
        this.cargarDatos();
      },
      error: (err) => {
        console.error(editId ? 'Error al actualizar contrato:' : 'Error al crear contrato:', err);
        this.guardandoContrato.set(false);
        const msg =
          err?.status === 409
            ? 'Ya existe un contrato registrado con el mismo inmueble, inquilino y fecha de inicio (409 Conflict).'
            : err?.error?.message ||
              err?.error?.error ||
              'No se pudo guardar el contrato. Revisa los datos seleccionados.';
        this.errorContrato.set(msg);
      },
    });
  }
}
