import { supabase } from "./supabase";

// Upload File
export async function uploadFile(bucket, filePath, file, options = {}) {
  const { error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: options.cacheControl || "3600",
      upsert: options.upsert || false,
    });

  if (error) {
    throw error;
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(filePath);

  return publicUrl;
}

// Delete File
export async function deleteFile(bucket, filePath) {
  const { error } = await supabase.storage
    .from(bucket)
    .remove([filePath]);

  if (error) {
    throw error;
  }

  return true;
}

// Get Public URL
export function getPublicUrl(bucket, filePath) {
  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(filePath);

  return publicUrl;
}

// Extract file path from public URL
export function pathFromPublicUrl(url, bucket) {
  if (!url) return null;

  try {
    const marker = `/storage/v1/object/public/${bucket}/`;
    const idx = url.indexOf(marker);

    if (idx === -1) return null;

    return decodeURIComponent(
      url.substring(idx + marker.length)
    );
  } catch (err) {
    console.error("pathFromPublicUrl error:", err);
    return null;
  }
}