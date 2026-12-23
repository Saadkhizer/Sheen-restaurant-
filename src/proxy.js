import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/session";

/**
 * Next.js 16 renamed the `middleware` convention to `proxy` -- the file AND
 * the exported function. Do not rename this back to middleware.js.
 *
 * The matcher is deliberately tiny. If it matched every route, the public
 * homepage and menu -- which need no auth at all -- would wait on a Supabase
 * call before rendering a single byte, and a slow backend would take the
 * whole site down rather than just the admin area.
 */
const PROTECTED = ["/admin"];
const AUTH_PAGES = ["/login"];

/* rev24: being signed in is not enough for /admin. Supabase lets anyone sign
   up by default, so a customer account would otherwise count as staff.
   app_metadata can only be written with the service role (user_metadata can be
   edited by the user, so never check that one). Make someone staff with:
   update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'
   where email = '...';
   This is only the front door: every admin page and server action must check
   the role again before it reads or writes anything. */
const isStaff = (user) => user?.app_metadata?.role === "admin";

/* rev24: carry refreshed session cookies over to the redirect */
function redirectWith(response, url) {
  const redirect = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}
/* /rev24 */

export async function proxy(request) {
  const { response, user } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (!isStaff(user) && PROTECTED.some((p) => pathname.startsWith(p))) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = ""; /* rev24: drop the visitor's own query string */
    url.searchParams.set("next", pathname);
    return redirectWith(response, url);
  }

  if (isStaff(user) && AUTH_PAGES.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return redirectWith(response, url);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
