"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { UserProfile } from "@/types/project";

interface AvatarUploaderProps {
  profile: UserProfile;
  onAvatarChanged: (avatarUrl: string, message: string) => void;
}

const MAX_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function getInitials(profile: UserProfile): string {
  const source = profile.fullName || profile.agencyName || profile.email || "SB";
  return source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AvatarUploader({
  profile,
  onAvatarChanged,
}: AvatarUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Please choose a JPG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image must be 2MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const filePath = `${profile.id}/avatar-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true, contentType: file.type });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const publicUrl = urlData.publicUrl;
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: profile.fullName,
          agencyName: profile.agencyName,
          websiteUrl: profile.websiteUrl,
          bio: profile.bio,
          avatarUrl: publicUrl,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Could not save avatar URL.");
        return;
      }

      onAvatarChanged(publicUrl, "Profile picture updated!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveAvatar() {
    setUploading(true);
    setError(null);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: profile.fullName,
          agencyName: profile.agencyName,
          websiteUrl: profile.websiteUrl,
          bio: profile.bio,
          avatarUrl: "",
        }),
      });
      if (!res.ok) {
        setError("Could not remove profile picture.");
        return;
      }
      onAvatarChanged("", "Profile picture removed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 border-b border-zinc-100 pb-6 sm:flex-row sm:items-center">
      <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-zinc-200 bg-indigo-50 text-xl font-bold text-indigo-700">
        {profile.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatarUrl}
            alt={profile.fullName || profile.agencyName}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{getInitials(profile)}</span>
        )}
      </div>

      <div className="flex-1">
        <p className="text-sm font-semibold text-zinc-950">Profile Picture</p>
        <p className="mt-0.5 text-xs text-zinc-500">
          JPG, PNG, WebP, or GIF up to 2MB. Displayed in your workspace and settings.
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(e) => void handleFileSelect(e)}
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Camera className="h-3.5 w-3.5" />
            )}
            {profile.avatarUrl ? "Change Photo" : "Upload Photo"}
          </Button>

          {profile.avatarUrl && (
            <Button
              variant="ghost"
              size="sm"
              disabled={uploading}
              onClick={() => void handleRemoveAvatar()}
              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </Button>
          )}
        </div>

        {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
      </div>
    </div>
  );
}
