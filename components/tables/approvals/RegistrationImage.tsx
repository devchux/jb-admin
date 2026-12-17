import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { etokenService } from "@/services/etoken";

export default function RegistrationImage({
  requestId,
  kind,
}: {
  requestId: string;
  kind: "selfie" | "signature";
}) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let objectUrl = "";
    const load = async () => {
      setUrl("");
      setError("");
      try {
        const { data } = await etokenService.getDocument(
          requestId,
          kind,
          signal,
        );
        if (signal.aborted) return;
        if (!["image/jpeg", "image/png"].includes(data.type)) throw new Error();
        objectUrl = URL.createObjectURL(data);
        setUrl(objectUrl);
      } catch (error) {
        let message = "Unable to load " + kind + ".";
        if (isAxiosError(error) && error.response?.data instanceof Blob) {
          try {
            const body = JSON.parse(await error.response.data.text());
            message = body.message || message;
          } catch {
            /* Empty authentication responses have no JSON body. */
          }
        }
        if (!signal.aborted) setError(message);
      }
    };
    void load();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [requestId, kind, retry]);

  return (
    <figure className="rounded-xl border p-3">
      <figcaption className="mb-2 text-sm font-medium capitalize">
        {kind}
      </figcaption>
      {error ? (
        <div role="alert" className="text-sm">
          {error}
          <Button variant="link" onClick={() => setRetry((n) => n + 1)}>
            Retry
          </Button>
        </div>
      ) : url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={"Customer " + kind}
          className="h-60 w-full object-contain"
          onError={() => setError("Unable to display " + kind + ".")}
        />
      ) : (
        <Skeleton className="h-60" />
      )}
    </figure>
  );
}
