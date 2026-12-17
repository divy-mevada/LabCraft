import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapDbRowToTemplate, type DbTemplateRow } from "@/lib/templates/shareCodec";
import type { NirmaCoverMetadata } from "@/types/cover";
import type { TemplateMode, TemplateOptionsBundle } from "@/types/template";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, templates: [] });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ configured: true, templates: [] });
  }

  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: error.message, templates: [] },
      { status: 500 }
    );
  }

  return NextResponse.json({
    configured: true,
    templates: (data as DbTemplateRow[]).map(mapDbRowToTemplate),
  });
}

export async function POST(req: Request) {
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
    name?: string;
    mode?: TemplateMode;
    cover?: NirmaCoverMetadata;
    options?: TemplateOptionsBundle;
  };

  if (!body.name?.trim() || !body.cover) {
    return NextResponse.json(
      { error: "Template name and cover data are required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("templates")
    .insert({
      user_id: user.id,
      name: body.name.trim(),
      mode: body.mode ?? "lab",
      cover_json: body.cover,
      options_json: body.options ?? {},
    })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Failed to save template." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { template: mapDbRowToTemplate(data as DbTemplateRow) },
    { status: 201 }
  );
}
