
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function redirectWithCookies(
  request: NextRequest,
  response: NextResponse,
  pathname: string,
  error?: string
) {
  const url = request.nextUrl.clone();

  url.pathname = pathname;
  url.search = "";

  if (error) {
    url.searchParams.set("error", error);
  }

  const redirectResponse = NextResponse.redirect(url);

  // Preserve cookies refreshed by Supabase during getUser().
  response.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });

  return redirectResponse;
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("Missing Supabase URL or anon key.");
    return new NextResponse("Server configuration error", {
      status: 500,
    });
  }

  const supabase = createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return redirectWithCookies(
      request,
      response,
      "/login",
      "login_required"
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    console.error("Profile lookup failed:", profileError);

    return redirectWithCookies(
      request,
      response,
      "/unauthorized",
      "profile_missing"
    );
  }

  const pathname = request.nextUrl.pathname;
  const role = profile.role;

  if (pathname.startsWith("/admin") && role !== "admin") {
    if (role === "teacher") {
      return redirectWithCookies(
        request,
        response,
        "/teacher"
      );
    }

    return redirectWithCookies(
      request,
      response,
      "/unauthorized",
      "role_not_allowed"
    );
  }

  if (pathname.startsWith("/teacher") && role !== "teacher") {
    if (role === "admin") {
      return redirectWithCookies(
        request,
        response,
        "/admin"
      );
    }

    return redirectWithCookies(
      request,
      response,
      "/unauthorized",
      "role_not_allowed"
    );
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/teacher/:path*"],
};
