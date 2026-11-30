import { ChangeDetectionStrategy, Component, computed, output, signal } from '@angular/core';
import { CreateSocialPostPayload } from '../../data-access/social.model';

const MAX_POST_LENGTH = 280;

@Component({
  selector: 'app-post-composer',
  imports: [],
  templateUrl: './post-composer.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class PostComposer {
  readonly publish = output<CreateSocialPostPayload>();

  readonly maxLength = MAX_POST_LENGTH;
  readonly quickTags = ['#VigilanciaComunitaria', '#Boyacá'] as const;

  readonly content = signal('');
  readonly selectedCategory = signal('Reporte Comunitario');
  readonly isCritical = signal(false);

  readonly charCount = computed(() => this.content().length);
  readonly isOverLimit = computed(() => this.charCount() > MAX_POST_LENGTH);
  readonly canPublish = computed(
    () => this.content().trim().length > 0 && !this.isOverLimit(),
  );

  onInput(event: Event): void {
    const textarea = event.target as HTMLTextAreaElement;
    this.content.set(textarea.value);
  }

  appendTag(tag: string): void {
    const current = this.content().trim();
    if (!current.includes(tag)) {
      this.content.set(current ? `${current} ${tag}` : `${tag} `);
    }
    this.selectedCategory.set(tag);
  }

  toggleCritical(): void {
    this.isCritical.update((value) => !value);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    if (!this.canPublish()) {
      return;
    }

    const critical = this.isCritical();
    this.publish.emit({
      content: this.content().trim(),
      category: critical ? 'Alerta Crítica' : this.selectedCategory(),
      isCritical: critical,
    });

    this.content.set('');
    this.selectedCategory.set('Reporte Comunitario');
    this.isCritical.set(false);
  }
}
