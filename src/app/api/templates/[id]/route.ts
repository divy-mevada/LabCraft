import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapDbRowToTemplate, type DbTemplateRow } from "@/lib/templates/shareCodec";
import type { NirmaCoverMetadata } from "@/types/cover";
import type { TemplateMode, TemplateOptionsBundle } from "@/types/template";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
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

  const patch: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (body.name !== undefined) patch.name = body.name.trim();
  if (body.mode !== undefined) patch.mode = body.mode;
  if (body.cover !== undefined) patch.cover_json = body.cover;
  if (body.options !== undefined) patch.options_json = body.options;

  const { data, error } = await supabase
    .from("templates")
    .update(patch)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Template not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    template: mapDbRowToTemplate(data as DbTemplateRow),
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabase
    .from("templates")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
