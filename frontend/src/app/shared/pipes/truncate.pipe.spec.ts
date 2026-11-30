import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('returns empty string for nullish values', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });

  it('keeps text untouched when within limit', () => {
    expect(pipe.transform('Alerta corta', 50)).toBe('Alerta corta');
  });

  it('truncates long text and appends trail', () => {
    expect(pipe.transform('Monitoreo epidemiológico activo', 9)).toBe('Monitoreo...');
  });
});
