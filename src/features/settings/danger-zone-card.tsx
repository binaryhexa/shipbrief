"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function DangerZoneCard() {
  const router = useRouter();
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDeleteAccount(e: React.FormEvent) {
    e.preventDefault();
    if (confirmText.trim() !== "DELETE") {
      setError('Type "DELETE" in all caps to confirm permanent deletion.');
      return;
    }

    setDeleting(true);
    setError(null);
    try {
      const res = await fetch("/api/account/delete", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not delete account.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Network error while deleting account.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Card className="border-rose-200 p-6">
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
        <div>
          <h2 className="text-base font-semibold text-rose-950">Delete Account</h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600">
            Permanently delete your ShipBrief account, profile picture, client portals,
            milestones, progress updates, and scope requests. This action cannot be undone.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleDeleteAccount}
        className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <input
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder='Type "DELETE" to confirm'
          className="h-10 flex-1 rounded-lg border border-rose-200 px-3 text-sm outline-none focus:border-rose-500"
        />
        <Button
          type="submit"
          variant="danger"
          disabled={deleting || confirmText.trim() !== "DELETE"}
        >
          {deleting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
          Delete My Account
        </Button>
      </form>

      {error && <p className="mt-2 text-xs text-rose-700">{error}</p>}
    </Card>
  );
}
