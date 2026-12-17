import type { NirmaCoverMetadata } from "@/types/cover";
import type {
  SharedTemplatePreview,
  TemplateMode,
  TemplateOptionsBundle,
  UserProfile,
  UserTemplate,
} from "@/types/template";

export interface DbProfileRow {
  id: string;
  email: string;
  full_name: string;
  roll_number: string;
  department: string;
  university_name: string;
  city_line: string;
  avatar_url?: string | null;
}

export interface DbTemplateRow {
  id: string;
  user_id: string;
  name: string;
  mode: TemplateMode;
  share_code: string | null;
  is_shared: boolean;
  import_count: number;
  cover_json: NirmaCoverMetadata;
  options_json: TemplateOptionsBundle;
  created_at: string;
  updated_at: string;
}

/**
 * Removes the creator's personal student name/roll number before sharing a template
 * publicly, optionally substituting the importing student's profile identity.
 */
export function buildPrivacySafeCover(
  cover: NirmaCoverMetadata,
  targetProfile?: UserProfile | null
): NirmaCoverMetadata {
  return {
    ...cover,
    students: [
      {
        id: "student-1",
        name: targetProfile?.fullName?.trim() || "",
        rollNumber: targetProfile?.rollNumber?.trim() || "",
      },
    ],
  };
}

/**
 * Extracts a bare share code from either a full URL (e.g. https://.../t/abc123) or raw code.
 */
export function extractShareCode(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return "";

  const pathMatch = trimmed.match(/\/t\/([a-zA-Z0-9_-]+)/);
  if (pathMatch?.[1]) return pathMatch[1];

  const queryMatch = trimmed.match(/[?&]template=([a-zA-Z0-9_-]+)/);
  if (queryMatch?.[1]) return queryMatch[1];

  return trimmed.replace(/[^a-zA-Z0-9_-]/g, "");
}

export function mapDbRowToProfile(row: DbProfileRow): UserProfile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    rollNumber: row.roll_number,
    department: row.department,
    universityName: row.university_name,
    cityLine: row.city_line,
    avatarUrl: row.avatar_url ?? undefined,
  };
}

export function mapDbRowToTemplate(row: DbTemplateRow): UserTemplate {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    mode: row.mode,
    shareCode: row.share_code,
    isShared: row.is_shared,
    importCount: row.import_count,
    cover: row.cover_json,
    options: row.options_json ?? {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function generateShareCode(length = 8): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

/**
 * Encodes a privacy-scrubbed template into a URL-safe Base64URL token.
 */
export function encodeLocalShareToken(template: UserTemplate): string {
  const scrubbedCover = buildPrivacySafeCover(template.cover);
  if (scrubbedCover.logoDataUrl && scrubbedCover.logoDataUrl.length > 16000) {
    delete scrubbedCover.logoDataUrl;
  }

  const payload: SharedTemplatePreview = {
    shareCode: "local",
    name: template.name,
    mode: template.mode,
    importCount: template.importCount,
    cover: scrubbedCover,
    options: template.options,
  };

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

/**
 * Decodes a Base64URL local template token from ?d=...
 */
export function decodeLocalShareToken(token: string): SharedTemplatePreview | null {
  try {
    const base64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as SharedTemplatePreview;
    if (!parsed || !parsed.name || !parsed.cover) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function extractLocalTokenFromInput(rawInput: string): string | null {
  const match = rawInput.trim().match(/[?&]d=([A-Za-z0-9_-]+)/);
  return match?.[1] ?? null;
}
