"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

function ProvisioningContent() {
  const params = useSearchParams();
  const router = useRouter();
  const jobId = params.get("jobId");

  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("Initializing...");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId) return;

    let stopped = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/provision/status?jobId=${encodeURIComponent(jobId)}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Status error");
        setProgress(data.progress ?? 0);
        setMessage(data.message || "");
        if (data.status === "ready") {
          // Redirect to user dashboard on completion
          router.replace("/dashboard/overview");
          return;
        }
      } catch (e: any) {
        setError(e.message || "Failed to get status");
      }
      if (!stopped) setTimeout(tick, 1000);
    };

    tick();
    return () => { stopped = true; };
  }, [jobId, router]);

  if (!jobId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-sm text-slate-600">Missing jobId.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-6">
      <div className="w-full max-w-md p-6 rounded-lg border bg-white dark:bg-slate-800">
        <div className="flex items-center gap-3 mb-4">
          <RefreshCw className="h-5 w-5 animate-spin text-sky-600" />
          <h1 className="text-lg font-semibold text-slate-900 dark:text-white">Configuring your workspace</h1>
        </div>
        <div className="text-slate-600 dark:text-slate-300 mb-4">{message}</div>
        <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded">
          <div className="h-2 bg-sky-600 rounded" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-2 text-right text-xs text-slate-500">{progress}%</div>
        {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
      </div>
    </div>
  );
}

export default function ProvisioningPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-sm text-slate-600">Loading…</div>
      </div>
    }>
      <ProvisioningContent />
    </Suspense>
  );
}
