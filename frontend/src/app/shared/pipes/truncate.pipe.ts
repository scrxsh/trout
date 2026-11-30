import { Pipe, PipeTransform } from '@angular/core';

/** Truncates text beyond `limit` characters and appends an ellipsis. */
@Pipe({
  name: 'truncate',
})
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, limit = 140, trail = '...'): string {
    if (!value) {
      return '';
    }
    if (value.length <= limit) {
      return value;
    }
    return `${value.slice(0, Math.max(0, limit)).trimEnd()}${trail}`;
  }
}
