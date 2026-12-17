import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapDbRowToProfile, type DbProfileRow } from "@/lib/templates/shareCodec";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, profile: null });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ configured: true, profile: null });
  }

  const { data: existing } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!existing) {
    const { data: created, error: insertErr } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        email: user.email ?? "",
        full_name:
          (user.user_metadata?.full_name as string | undefined) ||
          (user.user_metadata?.name as string | undefined) ||
          "",
        avatar_url: (user.user_metadata?.avatar_url as string | undefined) ?? null,
      })
      .select("*")
      .single();

    if (insertErr || !created) {
      return NextResponse.json(
        { configured: true, profile: null, error: insertErr?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      configured: true,
      profile: mapDbRowToProfile(created as DbProfileRow),
    });
  }

  return NextResponse.json({
    configured: true,
    profile: mapDbRowToProfile(existing as DbProfileRow),
  });
}

export async function PATCH(req: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured yet." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    fullName?: string;
    rollNumber?: string;
    department?: string;
    universityName?: string;
    cityLine?: string;
  };

  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: body.fullName?.trim() ?? "",
      roll_number: body.rollNumber?.trim().toUpperCase() ?? "",
      department: body.department?.trim() ?? "",
      university_name: body.universityName?.trim() ?? "",
      city_line: body.cityLine?.trim() ?? "",
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Failed to update profile." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    profile: mapDbRowToProfile(data as DbProfileRow),
  });
}
