export function isPublicLandingPath(pathname: string) {
  return pathname === "/" || pathname === "/landing";
}

export function isPublicPath(pathname: string) {
  return (
    isPublicLandingPath(pathname) ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/images/") ||
    pathname === "/favicon.ico" ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  );
}
