import { UrlMatcher, UrlSegment } from '@angular/router';

/**
 * Matches /path, /path/new and /path/5 with a single route, so the list stays in place while the
 * panel beside it opens, closes or changes record. The second part arrives as the `id` input.
 */
export function section(path: string): UrlMatcher {
  return (segments) => {
    if (segments[0]?.path !== path || segments.length > 2) {
      return null;
    }
    const posParams: Record<string, UrlSegment> = segments[1] ? { id: segments[1] } : {};
    return { consumed: segments, posParams };
  };
}
