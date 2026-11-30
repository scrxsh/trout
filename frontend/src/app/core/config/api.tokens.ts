import { inject, InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

/** Base URL for Trout backend API endpoints (overridable in SSR or tests). */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => environment.apiUrl,
});

/** Remove trailing slashes from an API base URL. */
export function normalizeApiBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

/** Build a resource base URL from the injected `API_BASE_URL` token. */
export function injectApiEndpoint(resourcePath: string): string {
  const baseUrl = normalizeApiBaseUrl(inject(API_BASE_URL));
  const normalizedPath = resourcePath.replace(/^\/+/, '');
  return `${baseUrl}/${normalizedPath}`;
}
