import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { AlertCard, SkeletonLoader, StatusBadge, getAlertStatusStyle, getAlertTypeStyle } from '@shared/index';
import { Alerta, EstadoAlerta, TipoAlerta } from './data-access/alert.model';
import { AlertsApiService } from './data-access/alerts-api.service';
import { AlertModal } from './ui/alert-modal/alert-modal';

@Component({
  selector: 'app-alerts',
  imports: [FormsModule, AlertModal, AlertCard, StatusBadge, SkeletonLoader],
  templateUrl: './alerts.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './alerts.css',
})
export class Alerts {
  private readonly alertasService = inject(AlertsApiService);
  private readonly destroyRef = inject(DestroyRef);

  readonly alertasResource = rxResource({
    stream: () => this.alertasService.getAlertas(),
  });

  tiposAlerta: TipoAlerta[] = ['Critica', 'Advertencia', 'Informativa'];
  estadosAlerta: EstadoAlerta[] = ['Activa', 'Programada', 'Resuelta', 'Completada'];

  // Estados visuales
  mostrarModal = signal(false);
  editandoAlerta = signal<Alerta | null>(null);
  readonly isSaving = signal(false);
  readonly mutationError = signal<string | null>(null);

  getTypeStyle = getAlertTypeStyle;
  getStatusClass = getAlertStatusStyle;

  // Filtros (ocultos por defecto según design.md)
  buscarTermino = signal('');
  filtroTipo = signal<TipoAlerta | 'Todas'>('Todas');
  filtroEstado = signal<EstadoAlerta | 'Todos'>('Todos');
  mostrarFiltros = signal(false);

  readonly totalCount = computed(() => (this.alertasResource.value() ?? []).length);
  readonly activasCount = computed(
    () => (this.alertasResource.value() ?? []).filter((a) => a.estado === 'Activa').length,
  );
  readonly criticasCount = computed(
    () => (this.alertasResource.value() ?? []).filter((a) => a.tipo === 'Critica').length,
  );
  readonly activeFiltersCount = computed(() => {
    let count = 0;
    if (this.filtroTipo() !== 'Todas') {
      count++;
    }
    if (this.filtroEstado() !== 'Todos') {
      count++;
    }
    if (this.buscarTermino().trim().length > 0) {
      count++;
    }
    return count;
  });

  // Datos del backend
  alertasDestacadas = computed(() => {
    const alertas = this.alertasResource.value() ?? [];
    return alertas.filter((a) => a.destacada).slice(0, 3);
  });

  // Filtrar las alertas
  alertasFiltradas = computed(() => {
    const termino = this.buscarTermino().toLowerCase();
    const tipo = this.filtroTipo();
    const estado = this.filtroEstado();
    const alertas = this.alertasResource.value() ?? [];
    const idDestacadasMostradas = new Set(this.alertasDestacadas().map((a) => a.id));

    return alertas
      .filter((a) => !idDestacadasMostradas.has(a.id))
      .filter(
        (a) =>
          a.titulo.toLowerCase().includes(termino) ||
          a.descripcion.toLowerCase().includes(termino),
      )
      .filter((a) => tipo === 'Todas' || a.tipo === tipo)
      .filter((a) => estado === 'Todos' || a.estado === estado);
  });

  limpiarFiltros(): void {
    this.buscarTermino.set('');
    this.filtroTipo.set('Todas');
    this.filtroEstado.set('Todos');
  }

  // Metodos para la modal
  abrirNueva(): void {
    this.mutationError.set(null);
    this.editandoAlerta.set(null);
    this.mostrarModal.set(true);
  }

  abrirEditar(alerta: Alerta): void {
    this.mutationError.set(null);
    this.editandoAlerta.set(alerta);
    this.mostrarModal.set(true);
  }

  cerrarModal(): void {
    this.mostrarModal.set(false);
    this.editandoAlerta.set(null);
    this.isSaving.set(false);
  }

  dismissError(): void {
    this.mutationError.set(null);
  }

  guardarAlerta(datosGenerados: Omit<Alerta, 'id'>): void {
    if (this.isSaving()) {
      return;
    }

    const editando = this.editandoAlerta();
    this.mutationError.set(null);
    this.isSaving.set(true);

    if (editando) {
      this.alertasService
        .actualizarAlerta(editando.id, { ...editando, ...datosGenerados })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (alertaActualizada) => {
            this.alertasResource.value.update((lista) =>
              (lista ?? []).map((a) => (a.id === alertaActualizada.id ? alertaActualizada : a)),
            );
            this.cerrarModal();
          },
          error: (err) => this.handleMutationError('actualizar', err),
        });
    } else {
      this.alertasService
        .crearAlerta(datosGenerados)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (nuevaAlerta) => {
            this.alertasResource.value.update((lista) => [nuevaAlerta, ...(lista ?? [])]);
            this.cerrarModal();
          },
          error: (err) => this.handleMutationError('crear', err),
        });
    }
  }

  eliminarAlerta(id: number): void {
    this.mutationError.set(null);
    this.alertasService
      .eliminarAlerta(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.alertasResource.value.update((lista) => (lista ?? []).filter((a) => a.id !== id));
        },
        error: (err) => this.handleMutationError('eliminar', err),
      });
  }

  private handleMutationError(action: string, err: unknown): void {
    console.error(`Error al ${action} la alerta:`, err);
    this.isSaving.set(false);
    this.mutationError.set(`No se pudo ${action} la alerta. Inténtalo de nuevo.`);
  }
}
