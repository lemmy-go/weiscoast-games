import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const tokenHash =
    request.nextUrl.searchParams.get("token_hash");

  const type =
    request.nextUrl.searchParams.get("type");

  const origin = process.env.NEXT_PUBLIC_SITE_URL;

  if (!origin) {
    return new Response(
      "Site configuration unavailable.",
      { status: 503 }
    );
  }

  if (tokenHash && type === "email") {
    const supabase = await createClient();

    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: "email",
    });

    if (!error) {
      return NextResponse.redirect(
        new URL("/member", origin)
      );
    }
  }

  return NextResponse.redirect(
    new URL("/login?verification=failed", origin)
  );
}
