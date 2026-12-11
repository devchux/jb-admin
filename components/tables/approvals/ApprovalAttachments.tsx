import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download, ExternalLink, File } from "lucide-react";
import { Button } from "@/components/ui/button";

export function getApprovalFiles(data?: object) {
  const files = data && "files" in data ? data.files : undefined;
  return Array.isArray(files)
    ? files.filter((file): file is string => typeof file === "string" && Boolean(file.trim()))
    : [];
}

function getFileUrl(file: string) {
  try {
    const url = new URL(file, typeof window === "undefined" ? undefined : window.location.origin);
    return ["http:", "https:"].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function getPreviewUrl(source: string) {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) return source;

  const url = new URL(source);
  const asset = url.pathname.match(/^\/corporate-banking\/api\/v1\/assets\/([a-z\d_-]+)$/i);
  if (url.origin !== new URL(base).origin || !asset || url.search) return source;

  const query = new URLSearchParams({
    proxy: "approvalAssets",
    endpoint: `/${asset[1]}`,
    responseType: "blob",
  });
  return `/api/proxy?${query}`;
}

function getFileName(url: URL | null, index: number) {
  const name = url?.pathname.split("/").pop();
  if (!name) return `Attachment ${index + 1}`;
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

type LoadedFile = {
  url: string;
  kind: "pdf" | "image" | "unknown";
};

function AttachmentSlide({ file, index }: { file: string; index: number }) {
  const url = getFileUrl(file);
  const source = url?.href;
  const name = getFileName(url, index);
  const [loaded, setLoaded] = useState<LoadedFile>();
  const [failed, setFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (!source) return;
    const requestUrl = source;
    const controller = new AbortController();
    let objectUrl: string | undefined;

    async function load() {
      try {
        const response = await fetch(getPreviewUrl(requestUrl), { signal: controller.signal });
        if (!response.ok) throw new Error("Attachment request failed");
        const blob = await response.blob();
        const mime = (response.headers.get("x-asset-content-type") ?? blob.type).split(";")[0];
        const signature = await blob.slice(0, 5).text();
        if (controller.signal.aborted) return;

        const kind = signature === "%PDF-" ? "pdf"
          : /^image\/(avif|bmp|gif|jpeg|png|webp|x-icon|vnd\.microsoft\.icon)$/.test(mime)
            ? "image"
            : "unknown";
        objectUrl = URL.createObjectURL(
          kind === "unknown" ? blob : blob.slice(0, blob.size, kind === "pdf" ? "application/pdf" : mime),
        );
        setLoaded({ url: objectUrl, kind });
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    void load();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [source]);

  return (
    <>
      <div className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 border-b bg-white px-3 py-2">
        <div className="flex min-w-0 flex-1 items-center gap-2 text-sm font-medium">
          <File className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
          <span className="break-all">{name}</span>
        </div>
        {loaded ? (
          <Button asChild variant="ghost" size="sm">
            <a href={loaded.url} download={name}><Download /> Download</a>
          </Button>
        ) : source && (
          <Button asChild variant="ghost" size="sm">
            <a href={source} target="_blank" rel="noopener noreferrer" download={name}>
              <ExternalLink /> Open file
            </a>
          </Button>
        )}
      </div>
      <div className="grid min-h-48 place-items-center bg-slate-100">
        {loaded?.kind === "pdf" ? (
          <iframe src={loaded.url} title={name} className="h-[55dvh] w-full border-0" />
        ) : loaded?.kind === "image" && !imageFailed ? (
          // Blob URLs are already local and do not need image optimization.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={loaded.url} alt={name} onError={() => setImageFailed(true)} className="max-h-[55dvh] max-w-full object-contain p-3" />
        ) : (
          <p role="status" className="max-w-sm px-4 py-8 text-center text-sm text-slate-600">
            {!source ? "This attachment link is unavailable."
              : failed ? "Preview couldn’t load. Open the file to view it or save a copy."
              : loaded ? "Preview unavailable. Download the file to view it."
              : "Loading preview…"}
          </p>
        )}
      </div>
    </>
  );
}

export function ApprovalAttachments({ files, title }: { files: string[]; title: string }) {
  const [active, setActive] = useState(0);
  if (!files.length) return null;
  const index = Math.min(active, files.length - 1);

  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold text-slate-900">{title}</h3>
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <AttachmentSlide key={JSON.stringify([index, files[index]])} file={files[index]} index={index} />
        {files.length > 1 && (
          <div className="flex items-center justify-center gap-4 border-t bg-white p-2">
            <Button type="button" variant="outline" size="icon" aria-label="Previous attachment"
              disabled={index === 0} onClick={() => setActive(index - 1)}>
              <ChevronLeft />
            </Button>
            <span aria-live="polite" className="min-w-16 text-center text-sm tabular-nums text-slate-600">
              {index + 1} of {files.length}
            </span>
            <Button type="button" variant="outline" size="icon" aria-label="Next attachment"
              disabled={index === files.length - 1} onClick={() => setActive(index + 1)}>
              <ChevronRight />
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
