import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  closeNativeDialog,
  getAlertTypeStyle,
  isBackdropClickOutsideDialog,
  openNativeDialog,
} from '@shared/index';
import { Alerta, EstadoAlerta, TipoAlerta } from '../../data-access/alert.model';

@Component({
  selector: 'app-alert-modal',
  imports: [CommonModule, FormsModule],
  templateUrl: './alert-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './alert-modal.css',
  host: {
    '(document:keydown.escape)': 'cerrarModal()',
  },
})
export class AlertModal {
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialogEl');

  alerta = input<Alerta | null>(null);
  errorMessage = input<string | null>(null);
  isSaving = input<boolean>(false);
  cerrar = output<void>();
  guardar = output<Omit<Alerta, 'id'>>();

  tiposAlerta: TipoAlerta[] = ['Critica', 'Advertencia', 'Informativa'];
  estadosAlerta: EstadoAlerta[] = ['Activa', 'Programada', 'Resuelta', 'Completada'];
  readonly getTypeStyle = getAlertTypeStyle;

  form = signal<Omit<Alerta, 'id'>>({
    titulo: '',
    descripcion: '',
    fecha: new Date().toISOString().split('T')[0],
    tipo: 'Informativa',
    estado: 'Activa',
    destacada: false,
  });

  readonly activeTypeStyle = computed(() => getAlertTypeStyle(this.form().tipo));

  constructor() {
    afterNextRender(() => {
      openNativeDialog(this.dialogRef()?.nativeElement);
    });

    effect(() => {
      const a = this.alerta();
      if (a) {
        this.form.set({ ...a });
      } else {
        this.form.set({
          titulo: '',
          descripcion: '',
          fecha: new Date().toISOString().split('T')[0],
          tipo: 'Informativa',
          estado: 'Activa',
          destacada: false,
        });
      }
    });
  }

  patchForm(patch: Partial<Omit<Alerta, 'id'>>): void {
    this.form.update((f) => ({ ...f, ...patch }));
  }

  onGuardar(): void {
    const f = this.form();
    if (!f.titulo.trim() || !f.descripcion.trim()) return;
    this.guardar.emit(f);
  }

  cerrarModal(): void {
    closeNativeDialog(this.dialogRef()?.nativeElement);
    this.cerrar.emit();
  }

  protected onDialogCancel(event: Event): void {
    event.preventDefault();
    this.cerrarModal();
  }

  protected onDialogClose(): void {
    this.cerrar.emit();
  }

  protected onDialogClick(event: MouseEvent): void {
    if (isBackdropClickOutsideDialog(event, this.dialogRef()?.nativeElement)) {
      this.cerrarModal();
    }
  }
}
