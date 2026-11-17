import { Platform } from "react-native";

export async function photoFormData(uri: string, isPrimary = true): Promise<FormData> {
  const form = new FormData();

  if (Platform.OS === "web") {
    // On web the picker returns a blob:/data: URL, so upload the real file contents.
    const blob = await (await fetch(uri)).blob();
    const extension = blob.type.split("/")[1] ?? "jpeg";
    form.append("image", blob, `photo.${extension}`);
  } else {
    const filename = uri.split("/").pop() ?? "photo.jpg";
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1] === "jpg" ? "jpeg" : match[1]}` : "image/jpeg";
    // React Native's FormData accepts this shape even though it's not a real Blob.
    form.append("image", { uri, name: filename, type } as unknown as Blob);
  }

  form.append("is_primary", String(isPrimary));
  return form;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return "agora mesmo";
  if (minutes < 60) return `há ${minutes} min`;
  if (hours < 24) return `há ${hours}h`;
  if (days < 30) return `há ${days}d`;
  return formatDate(iso);
}
