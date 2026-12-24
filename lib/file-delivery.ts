const headers = { "Cache-Control": "private, no-store, max-age=0", "X-Content-Type-Options": "nosniff" };

export function fileNotFound() {
  return new Response("Not found", { status: 404, headers });
}

export function deliverFile(bytes: Uint8Array<ArrayBuffer>, mimeType: string, name: string) {
  const safeName = name.replace(/[^\x20-\x7e]|["\\]/g, "_").slice(0, 180);
  return new Response(bytes, { headers: {
    ...headers, "Content-Type": mimeType, "Content-Disposition": `inline; filename="${safeName || "rainca"}"`
  } });
}

export function redirectFile(url: string, requestUrl: string) {
  try {
    const target = new URL(url, requestUrl);
    if (!["http:", "https:"].includes(target.protocol) || target.username || target.password) return fileNotFound();
    return new Response(null, { status: 307, headers: { ...headers, Location: target.href } });
  } catch {
    return fileNotFound();
  }
}
