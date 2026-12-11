import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { PortalView } from "@/features/portal/portal-view";
import { getPortalProject } from "@/lib/storage/service";

interface PortalPageProps {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = {
  title: "Client Progress Portal — ShipBrief",
  description:
    "Live project milestones, plain-English progress updates, and change requests.",
};

async function PortalContent({ params }: PortalPageProps) {
  await connection();
  const { slug } = await params;
  const project = await getPortalProject(slug);

  if (!project) {
    notFound();
  }

  return <PortalView initialProject={project} />;
}

export default function ClientPortalPage({ params }: PortalPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 text-sm text-zinc-500">
          Loading client portal...
        </div>
      }
    >
      <PortalContent params={params} />
    </Suspense>
  );
}
