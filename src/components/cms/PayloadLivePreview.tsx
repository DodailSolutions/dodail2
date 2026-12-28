"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/**
 * Listens for Payload Studio Live Preview postMessage updates and refreshes the server-rendered route
 * whenever an editor changes fields in the split-screen CMS editor.
 */
export function PayloadLivePreview({ cmsOrigin, isDraft }: { cmsOrigin: string | null; isDraft: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (!cmsOrigin) return;
    let allowedOrigin: string;
    try {
      allowedOrigin = new URL(cmsOrigin).origin;
    } catch {
      return;
    }

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== allowedOrigin) return;
      const data = event.data as { type?: string } | null;
      if (data && (data.type === "payload-live-preview" || data.type === "payload-document-event")) {
        router.refresh();
      }
    };

    window.addEventListener("message", onMessage);
    // Notify the parent Payload Live Preview frame that the preview route is ready.
    if (window.parent !== window) {
      window.parent.postMessage({ type: "payload-live-preview", ready: true }, allowedOrigin);
    }
    return () => window.removeEventListener("message", onMessage);
  }, [cmsOrigin, router]);

  if (!isDraft) return null;

  return (
    <div
      role="status"
      className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-2 border-b border-[#FA5B0F]/40 bg-[#071A28] px-4 py-2 text-xs text-[#F5F8FC]"
    >
      <span>
        <strong className="font-mono uppercase tracking-wider text-[#FA5B0F]">Preview mode</strong> — showing draft content from Dodail Studio.
      </span>
      <Link href="/api/cms/preview?exit=1&path=/" prefetch={false} className="underline hover:text-[#FA5B0F]">
        Exit preview
      </Link>
    </div>
  );
}
