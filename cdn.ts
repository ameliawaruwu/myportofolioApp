/**
 * CDNKroombox client (server-side only — the API key never reaches the browser).
 *
 * Configure in .env:
 *   CDN_API_URL     base URL of the edge API, e.g. https://api-cdn.kroombox.com
 *   CDN_API_KEY     project API key (kb_...)
 *   CDN_PROJECT_ID  optional, target project
 *   CDN_FOLDER_ID   optional, target folder (parentId)
 *   CDN_PUBLIC_URL  optional, base URL used in delivery links (custom domain);
 *                   defaults to CDN_API_URL
 *
 * When CDN_API_URL or CDN_API_KEY is empty the CDN is off and the server keeps
 * storing uploads in public/uploads.
 */

const trimSlash = (s: string) => s.replace(/\/+$/, "");

const apiUrl = () => trimSlash(process.env.CDN_API_URL || "");
const apiKey = () => process.env.CDN_API_KEY || "";
const publicUrl = () => trimSlash(process.env.CDN_PUBLIC_URL || "") || apiUrl();

export function isCdnEnabled(): boolean {
  return Boolean(apiUrl() && apiKey());
}

/** True when `url` already points at our CDN, so it needs no re-upload. */
export function isCdnUrl(url: string): boolean {
  if (!isCdnEnabled() || !url) return false;
  return url.startsWith(publicUrl() + "/") || url.startsWith(apiUrl() + "/");
}

async function cdnFetch(pathname: string, init: RequestInit = {}) {
  const res = await fetch(apiUrl() + pathname, {
    ...init,
    headers: { "x-api-key": apiKey(), ...(init.headers || {}) },
    signal: AbortSignal.timeout(60_000),
  });
  const text = await res.text();
  let body: any = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { error: text.slice(0, 200) };
  }
  if (!res.ok) {
    const msg = body?.error || res.statusText;
    throw new Error(`CDN ${init.method || "GET"} ${pathname} gagal (${res.status}): ${msg}`);
  }
  return body;
}

const PENDING = new Set(["processing", "uploading", "pending", "queued"]);

/**
 * Uploads one file and returns its permanent public delivery URL.
 * Processing on the CDN is asynchronous, so this waits (up to ~45s) until the
 * asset is ready before handing the URL out.
 */
export async function uploadToCdn(buffer: Buffer, fileName: string, mimeType: string): Promise<string> {
  if (!isCdnEnabled()) throw new Error("CDN belum dikonfigurasi (CDN_API_URL / CDN_API_KEY).");

  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(buffer)], { type: mimeType }), fileName);
  form.append("fileName", fileName);
  form.append("mimeType", mimeType);
  if (process.env.CDN_PROJECT_ID) form.append("projectId", process.env.CDN_PROJECT_ID);
  if (process.env.CDN_FOLDER_ID) form.append("parentId", process.env.CDN_FOLDER_ID);

  const uploaded = await cdnFetch("/api/bridge/upload", { method: "POST", body: form });
  const id: string | undefined = uploaded.fileId || uploaded.id;
  if (!id) throw new Error("CDN tidak mengembalikan fileId.");

  let viewPath = `/api/bridge/view/${encodeURIComponent(id)}`;
  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    const detail = await cdnFetch(`/api/bridge/files/${encodeURIComponent(id)}?sign=0`).catch(() => null);
    if (detail) {
      const status = String(detail.status || "").toLowerCase();
      if (status === "failed" || status === "error") throw new Error(`CDN gagal memproses ${fileName}.`);
      if (typeof detail.url === "string" && detail.url.startsWith("/")) viewPath = detail.url;
      if (!PENDING.has(status)) break;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }

  return publicUrl() + viewPath;
}
