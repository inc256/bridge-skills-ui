const PROFILE_IMAGE_BUCKET = "Profile_Images";

type ProfileImageUploadOptions = {
  file: File;
  userId: string;
  supabaseUrl: string;
  anonKey: string;
  accessToken: string;
};

type SupabaseUserMetadataOptions = {
  metadata: Record<string, unknown>;
  supabaseUrl: string;
  anonKey: string;
  accessToken: string;
};

type SupabaseUserProfileOptions = SupabaseUserMetadataOptions & {
  email?: string;
};

export async function updateSupabaseUserProfile({
  metadata,
  email,
  supabaseUrl,
  anonKey,
  accessToken,
}: SupabaseUserProfileOptions): Promise<{ metadata: Record<string, unknown>; email?: string; newEmail?: string }> {
  let response: Response;
  try {
    response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/auth/v1/user`, {
      method: "PUT",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...(Object.keys(metadata).length > 0 ? { data: metadata } : {}),
        ...(email ? { email } : {}),
      }),
    });
  } catch (error) {
    throw new Error(`Could not connect to Supabase Auth: ${error instanceof Error ? error.message : String(error)}`);
  }

  const responseText = await response.text();
  if (!response.ok) {
    let detail = `User update failed (${response.status}).`;
    try {
      const payload = JSON.parse(responseText);
      detail = payload?.msg ?? payload?.message ?? payload?.error_description ?? payload?.error ?? detail;
    } catch {
      if (responseText) detail = responseText;
    }
    throw new Error(`Could not save profile metadata: ${typeof detail === "string" ? detail : JSON.stringify(detail)}`);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(responseText);
  } catch {
    throw new Error("Supabase Auth returned an invalid profile response.");
  }
  if (
    !payload
    || typeof payload !== "object"
    || !("user_metadata" in payload)
    || !payload.user_metadata
    || typeof payload.user_metadata !== "object"
  ) {
    throw new Error("Supabase Auth did not return updated profile metadata.");
  }
  return {
    metadata: payload.user_metadata as Record<string, unknown>,
    email: "email" in payload && typeof payload.email === "string" ? payload.email : undefined,
    newEmail: "new_email" in payload && typeof payload.new_email === "string" ? payload.new_email : undefined,
  };
}

export async function updateSupabaseUserMetadata(options: SupabaseUserMetadataOptions): Promise<Record<string, unknown>> {
  const result = await updateSupabaseUserProfile(options);
  return result.metadata;
}

export async function uploadProfileImageToStorage({
  file,
  userId,
  supabaseUrl,
  anonKey,
  accessToken,
}: ProfileImageUploadOptions): Promise<string> {
  const extension = file.name.toLowerCase().split(".").pop() ?? "";
  const fallbackTypes: Record<string, string> = {
    webp: "image/webp",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    svg: "image/svg+xml",
    avif: "image/avif",
  };
  const contentType = file.type.startsWith("image/") ? file.type : fallbackTypes[extension];
  if (!contentType) {
    throw new Error("Choose an image file for your profile photo.");
  }
  if (!userId.trim()) {
    throw new Error("The signed-in user ID is required to upload a profile photo.");
  }

  const filename = file.name.split(/[\\/]/).pop()?.replace(/[^a-zA-Z0-9._-]/g, "-") || "profile-image";
  const objectPath = `${userId}/${crypto.randomUUID()}-${filename}`;
  const encodedPath = objectPath.split("/").map(encodeURIComponent).join("/");
  let response: Response;
  try {
    response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/${PROFILE_IMAGE_BUCKET}/${encodedPath}`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": contentType,
        "Cache-Control": "max-age=3600",
      },
      body: file,
    });
  } catch (error) {
    throw new Error(`Could not connect to Supabase Storage: ${error instanceof Error ? error.message : String(error)}`);
  }

  if (!response.ok) {
    let detail = `Storage upload failed (${response.status}).`;
    if (response.headers.get("content-type")?.toLowerCase().includes("application/json")) {
      try {
        const payload = await response.json();
        detail = payload?.message ?? payload?.error ?? payload?.error_description ?? detail;
        if (typeof detail !== "string") detail = JSON.stringify(detail);
      } catch {
        detail = `Storage upload failed (${response.status}).`;
      }
    }
    throw new Error(`Could not upload profile photo: ${detail}`);
  }

  return `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/${PROFILE_IMAGE_BUCKET}/${encodedPath}`;
}
