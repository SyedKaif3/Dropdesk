export const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB tab-memory guard
export const MAX_IMAGE_DIM = 8192; // Prevent canvas memory exhaustion

export function safeFileName(name: string, fallback = "file"): string {
  const cleaned = name
    .replace(/[/\\?%*:|"<>]/g, "-")
    .replace(/\.\.+/g, ".")
    .trim();
  return cleaned || fallback;
}

export function checkFileSize(file: File): string | null {
  if (file.size > MAX_FILE_BYTES) {
    return `"${file.name}" exceeds the 50 MB browser safety limit.`;
  }
  return null;
}
