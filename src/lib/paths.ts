/**
 * Caminho relativo respeitando o BASE_PATH configurado no Astro.
 * Use apenas para links internos e arquivos em /public.
 */
export function toBase(path = '/'): string {
  const base = import.meta.env.BASE_URL || '/';
  if (!path || path === '/') return base;
  if (/^(https?:|mailto:|tel:|#|data:)/i.test(path)) return path;
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

/** Remove barras extras para comparar a rota atual com um href. */
export function normalizePath(pathname: string): string {
  if (!pathname) return '/';
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

export function isCurrentPath(currentPath: string, href: string): boolean {
  return normalizePath(currentPath) === normalizePath(toBase(href));
}
