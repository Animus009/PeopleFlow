import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { revalidatePath } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data: claimsData } = await supabase.auth.getClaims();
    if (claimsData?.claims) {
      await supabase.auth.signOut();
    }
  }

  revalidatePath("/", "layout");
  const response = NextResponse.redirect(new URL("/login", req.url), {
    status: 302,
  });
  response.cookies.set("pf_entered", "", {
    path: "/",
    maxAge: 0,
  });
  return response;
}
