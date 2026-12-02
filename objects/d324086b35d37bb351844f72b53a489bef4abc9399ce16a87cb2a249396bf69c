type StudentDestination = 'preparation' | 'progress';

/** Presentation links use Student's fixed routes. They carry no access or assessment intent. */
export function studentTrainingDestination(base: string, destination: StudentDestination, moduleSlug?: string): string | null {
  try {
    const origin = new URL(base);
    if (!['https:', 'http:'].includes(origin.protocol) || origin.username || origin.password) return null;
    const modulePath = moduleSlug && /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/.test(moduleSlug) ? '/' + encodeURIComponent(moduleSlug) : '';
    const route = destination === 'progress' ? 'progress' : 'simulation' + modulePath;
    return new URL('/#/' + route, origin).href;
  } catch {
    return null;
  }
}
