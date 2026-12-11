import type { Project } from "@/types/project";

export function createSeedProjects(): Project[] {
  const now = new Date();
  const daysAgo = (days: number) =>
    new Date(now.getTime() - days * 86_400_000).toISOString();

  return [
    {
      id: "proj_acme_01",
      slug: "acme-commerce-revamp",
      name: "Acme Commerce Checkout Revamp",
      clientName: "Acme Retail Co.",
      agencyName: "Northstar Studio",
      repoUrl: "vercel/next.js",
      baseBudgetUsd: 12500,
      targetLaunchDate: "2027-01-15",
      accessPin: "",
      showBranding: true,
      milestones: [
        {
          id: "ms_1",
          title: "Design System & Storefront Foundation",
          description: "Responsive catalog layout, typography system, and mobile navigation.",
          status: "approved",
          dueDate: "2026-11-28",
          approvedAt: daysAgo(12),
          approvedBy: "Sarah Chen (VP Product)",
        },
        {
          id: "ms_2",
          title: "One-Page Express Checkout",
          description: "Apple Pay, card checkout, promo codes, and automatic tax calculation.",
          status: "ready_for_review",
          dueDate: "2026-12-14",
        },
        {
          id: "ms_3",
          title: "Customer Order Portal & Receipts",
          description: "Self-serve order tracking, downloadable PDF invoices, and email alerts.",
          status: "in_progress",
          dueDate: "2026-12-28",
        },
        {
          id: "ms_4",
          title: "QA Testing & Production Launch",
          description: "Load testing, analytics verification, and zero-downtime DNS cutover.",
          status: "planned",
          dueDate: "2027-01-15",
        },
      ],
      updates: [
        {
          id: "upd_1",
          title: "New Capability: Express Checkout & Automatic PDF Receipts",
          summary:
            "Customers can now complete purchases on a single screen and immediately receive branded PDF invoices by email.",
          category: "feature",
          impact: "Cuts checkout steps in half to boost mobile conversion rate.",
          commitShas: ["a4f91c2", "8d10b44"],
          publishedAt: daysAgo(1),
        },
        {
          id: "upd_2",
          title: "Speed Boost: 42% Faster Product Catalog Loading",
          summary:
            "Optimized image delivery and catalog queries so collection pages load almost instantaneously on mobile connections.",
          category: "performance",
          impact: "Reduces shopper drop-off on product listing pages.",
          commitShas: ["7c04d11"],
          publishedAt: daysAgo(4),
        },
        {
          id: "upd_3",
          title: "Security Hardening: Upgraded Customer Session Protection",
          summary:
            "Resolved a rare sign-in timeout issue on mobile Safari and added stricter payment notification checks.",
          category: "security",
          impact: "Keeps returning shoppers logged in reliably and safeguards checkout events.",
          commitShas: ["9b21e80"],
          publishedAt: daysAgo(7),
        },
      ],
      scopeRequests: [
        {
          id: "sr_1",
          title: "Add Multi-Currency Switcher (USD / EUR / GBP)",
          description:
            "Our UK distributor asked if shoppers can toggle prices between USD, EUR, and GBP before checkout.",
          requestedBy: "Sarah Chen",
          status: "quoted",
          estimatedCostUsd: 1400,
          estimatedDays: 3,
          developerNote:
            "Includes live FX rate sync, currency switcher in navbar, and localized checkout totals. Adds 3 days to timeline.",
          createdAt: daysAgo(2),
        },
        {
          id: "sr_2",
          title: "Custom Gift Note Field at Checkout",
          description: "Let buyers attach a short gift message for holiday orders.",
          requestedBy: "Sarah Chen",
          status: "approved",
          estimatedCostUsd: 450,
          estimatedDays: 1,
          developerNote: "Included in order confirmation emails and packing slips.",
          createdAt: daysAgo(9),
          resolvedAt: daysAgo(8),
        },
      ],
      createdAt: daysAgo(20),
      updatedAt: daysAgo(1),
    },
  ];
}
