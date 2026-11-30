import { TestBed } from '@angular/core/testing';
import { SidebarStateService } from './sidebar-state.service';

describe('SidebarStateService', () => {
  let service: SidebarStateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SidebarStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('toggles collapsed state', () => {
    const initial = service.collapsed();
    service.toggle();
    expect(service.collapsed()).toBe(!initial);
  });
});
