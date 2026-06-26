export const ADMIN_INTERNAL_ROOT = "/admin";
export const ADMIN_PUBLIC_ROOT = "/";

export function isAdminInternalPath(pathname: string) {
  return (
    pathname === ADMIN_INTERNAL_ROOT ||
    pathname.startsWith(`${ADMIN_INTERNAL_ROOT}/`)
  );
}

export function toAdminPublicPath(path: string) {
  const [pathname, suffix = ""] = splitPathSuffix(path);

  if (pathname === ADMIN_INTERNAL_ROOT) {
    return `${ADMIN_PUBLIC_ROOT}${suffix}`;
  }

  if (pathname.startsWith(`${ADMIN_INTERNAL_ROOT}/`)) {
    return `${pathname.slice(ADMIN_INTERNAL_ROOT.length)}${suffix}`;
  }

  return path;
}

export function toAdminInternalPath(pathname: string) {
  if (isAdminInternalPath(pathname)) {
    return pathname;
  }

  if (pathname === ADMIN_PUBLIC_ROOT) {
    return ADMIN_INTERNAL_ROOT;
  }

  return `${ADMIN_INTERNAL_ROOT}${pathname.startsWith("/") ? "" : "/"}${pathname}`;
}

function splitPathSuffix(path: string) {
  const suffixIndex = path.search(/[?#]/);

  if (suffixIndex === -1) {
    return [path, ""] as const;
  }

  return [path.slice(0, suffixIndex), path.slice(suffixIndex)] as const;
}
