import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/auth/services/auth.service';
import { AppearancePreferencesService, SettingsModalService } from '@features/settings';
import {
  closeNativeDialog,
  isBackdropClickOutsideDialog,
  openNativeDialog,
} from '@shared/index';
import { SupportModalService } from './data-access/support-modal.service';
import {
  SUPPORT_FAQS,
  SUPPORT_NAV_ITEMS,
  SUPPORT_TICKET_CATEGORIES,
  SupportSectionId,
  SupportTicket,
  SupportTicketPriority,
} from './data-access/support.model';
import { SupportNav } from './ui/support-nav/support-nav';

const TICKETS_STORAGE_KEY = 'trout-support-tickets';
const SUPPORT_EMAIL = 'soporte.sisla@unisangil.edu.co';

@Component({
  selector: 'app-support',
  imports: [SupportNav],
  templateUrl: './support.html',
  styleUrl: './support.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class Support {
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialogEl');
  private readonly platformId = inject(PLATFORM_ID);
  private readonly supportModal = inject(SupportModalService);
  private readonly settingsModal = inject(SettingsModalService);
  private readonly authService = inject(AuthService, { optional: true });
  private readonly router = inject(Router, { optional: true });
  protected readonly prefs = inject(AppearancePreferencesService);

  constructor() {
    afterNextRender(() => {
      openNativeDialog(this.dialogRef()?.nativeElement);
    });
  }

  protected readonly activeSection = this.supportModal.activeSection;
  protected readonly activeSectionLabel = computed(
    () =>
      SUPPORT_NAV_ITEMS.find((item) => item.id === this.activeSection())?.label ??
      'Preguntas frecuentes',
  );

  protected readonly categories = SUPPORT_TICKET_CATEGORIES;
  protected readonly priorities: readonly SupportTicketPriority[] = ['Baja', 'Media', 'Alta'];
  protected readonly supportEmail = SUPPORT_EMAIL;

  protected readonly faqSearch = signal('');
  protected readonly expandedFaqId = signal<string | null>(SUPPORT_FAQS[0]?.id ?? null);

  protected readonly filteredFaqs = computed(() => {
    const term = this.faqSearch().trim().toLowerCase();
    if (!term) {
      return SUPPORT_FAQS;
    }
    return SUPPORT_FAQS.filter(
      (item) =>
        item.question.toLowerCase().includes(term) ||
        item.answer.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term),
    );
  });

  protected readonly ticketCategory = signal<string>(SUPPORT_TICKET_CATEGORIES[0]);
  protected readonly ticketPriority = signal<SupportTicketPriority>('Media');
  protected readonly ticketSubject = signal('');
  protected readonly ticketDetail = signal('');
  protected readonly tickets = signal<readonly SupportTicket[]>(this.loadTickets());

  protected readonly feedbackMessage = signal<string | null>(null);

  protected readonly diagnosticSnapshot = computed(() => {
    const lightingMap = {
      light: 'Claro',
      dark: 'Oscuro',
      'high-contrast': 'Alto contraste',
    } as const;
    const densityMap = {
      compact: 'Compacta',
      comfortable: 'Cómoda',
      spacious: 'Amplia',
    } as const;

    const isAuth = this.authService?.isAuthenticated() ?? false;
    return {
      sessionStatus: isAuth ? 'Sesión activa' : 'Sin sesión verificada',
      lightingLabel: lightingMap[this.prefs.lightingMode()],
      densityLabel: densityMap[this.prefs.density()],
      fontScalePx: `${this.prefs.fontScale()}px`,
      currentRoute: this.router?.url || '/inicio',
      modulesLabel: 'Analytics · Mapa · Alertas · Soporte',
    };
  });

  protected close(): void {
    closeNativeDialog(this.dialogRef()?.nativeElement);
    this.supportModal.close();
  }

  protected onDialogCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  protected onDialogClose(): void {
    if (this.supportModal.isOpen()) {
      this.supportModal.close();
    }
  }

  protected onDialogClick(event: MouseEvent): void {
    if (isBackdropClickOutsideDialog(event, this.dialogRef()?.nativeElement)) {
      this.close();
    }
  }

  protected selectSection(section: SupportSectionId): void {
    this.feedbackMessage.set(null);
    this.supportModal.selectSection(section);
  }

  protected toggleFaq(id: string): void {
    this.expandedFaqId.update((current) => (current === id ? null : id));
  }

  protected onCategoryChange(event: Event): void {
    this.ticketCategory.set((event.target as HTMLSelectElement).value);
  }

  protected submitTicket(event?: Event): void {
    event?.preventDefault();
    const subject = this.ticketSubject().trim();
    const detail = this.ticketDetail().trim();
    if (!subject || !detail) {
      return;
    }

    const num = String(100 + ((this.tickets().length + 1) % 899)).padStart(3, '0');
    const created: SupportTicket = {
      id: `TRT-2026-${num}`,
      category: this.ticketCategory(),
      priority: this.ticketPriority(),
      subject,
      detail,
      createdAt: new Date().toLocaleDateString('es-CO'),
    };

    const next = [created, ...this.tickets()].slice(0, 5);
    this.tickets.set(next);
    this.persistTickets(next);
    this.ticketSubject.set('');
    this.ticketDetail.set('');
    this.feedbackMessage.set('Ticket creado.');
  }

  protected clearTickets(): void {
    this.tickets.set([]);
    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.removeItem(TICKETS_STORAGE_KEY);
      } catch {
        // Ignore storage errors in restricted environments.
      }
    }
  }

  protected copyDiagnostic(): void {
    this.copyText(JSON.stringify(this.diagnosticSnapshot(), null, 2));
  }

  protected copyContactEmail(): void {
    this.copyText(SUPPORT_EMAIL);
  }

  protected openAppearanceSettings(): void {
    this.supportModal.close();
    this.settingsModal.open();
  }

  protected getPriorityBadgeClass(priority: SupportTicketPriority): string {
    switch (priority) {
      case 'Alta':
        return 'bg-status-critical-container text-on-status-critical-container border border-status-critical/25';
      case 'Media':
        return 'bg-status-warning-container text-on-status-warning-container border border-status-warning/25';
      case 'Baja':
        return 'bg-status-success-container text-on-status-success-container border border-status-success/25';
    }
  }

  private copyText(text: string): void {
    if (isPlatformBrowser(this.platformId) && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => undefined);
    }
    this.feedbackMessage.set('Copiado.');
  }

  private loadTickets(): SupportTicket[] {
    if (!isPlatformBrowser(this.platformId)) {
      return [];
    }
    try {
      const raw = localStorage.getItem(TICKETS_STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as SupportTicket[]) : [];
    } catch {
      return [];
    }
  }

  private persistTickets(tickets: readonly SupportTicket[]): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(tickets));
    } catch {
      // Ignore storage quota errors.
    }
  }
}
