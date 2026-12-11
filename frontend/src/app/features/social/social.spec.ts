import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Social } from './social';

describe('Social', () => {
  let component: Social;
  let fixture: ComponentFixture<Social>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Social],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Social);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should publish a new post at the top of the feed', () => {
    const initialCount = component.posts().length;

    component.onPublish({
      content: 'Reporte de prueba en zona norte',
      category: '#Boyacá',
      isCritical: true,
    });

    expect(component.posts().length).toBe(initialCount + 1);
    expect(component.posts()[0].content).toBe('Reporte de prueba en zona norte');
    expect(component.posts()[0].isCriticalAlert).toBe(true);
  });

  it('should hide search filter by default and filter posts by active tab and search query input', () => {
    expect(component.mostrarFiltros()).toBe(false);
    expect(fixture.nativeElement.querySelector('#social-search-input')).toBeNull();

    component.activeTab.set('alerts');
    expect(component.filteredPosts().every((post) => post.isCriticalAlert)).toBe(true);

    component.activeTab.set('for-you');
    const filtersBtn = Array.from(
      fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>,
    ).find((b) => b.textContent?.includes('Filtros'));
    filtersBtn?.click();
    fixture.detectChanges();

    const searchInput = fixture.nativeElement.querySelector(
      'input[aria-label="Buscar reportes o temas"]',
    ) as HTMLInputElement;
    searchInput.value = 'Inmunización';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.filteredPosts().length).toBe(1);
    expect(component.filteredPosts()[0].id).toBe('post-3');

    component.onSelectTrend('#ControlVectoresDengue');
    expect(component.filteredPosts().length).toBe(1);
    expect(component.filteredPosts()[0].id).toBe('post-2');
  });

  it('should toggle like count and authority follow state', () => {
    const postBefore = component.posts().find((p) => p.id === 'post-2')!;
    const initialLikes = postBefore.likesCount;

    component.onToggleLike('post-2');
    const postAfter = component.posts().find((p) => p.id === 'post-2')!;
    expect(postAfter.liked).toBe(true);
    expect(postAfter.likesCount).toBe(initialLikes + 1);

    const authorityBefore = component.authorities().find((a) => a.id === 'sivigila')!;
    expect(authorityBefore.following).toBe(false);
    component.onToggleFollow('sivigila');
    expect(component.authorities().find((a) => a.id === 'sivigila')!.following).toBe(true);
  });
});
