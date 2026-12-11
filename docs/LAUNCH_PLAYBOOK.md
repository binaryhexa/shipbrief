# ShipBrief — Complete Launch, Monetization & Marketing Playbook

Panduan lengkap langkah demi langkah dari kode lokal sampai bisa jualan ke pasar global (USD) dan dapat pembeli pertama.

---

## Fase 1: Persiapan Production (Hari 1–2)

### 1.1 Push Kode ke GitHub
1. Buat repository baru di GitHub (private/public).
2. Push folder proyek `shipbrief` ke GitHub:
   ```bash
   git add .
   git commit -m "feat: initial ShipBrief MVP"
   git branch -M main
   git remote add origin https://github.com/USERNAME/shipbrief.git
   git push -u origin main
   ```

### 1.2 Upgrade Penyimpanan dari JSON Lokal ke Supabase
Di proyek ini, akses database sudah dipisah lewat interface `ProjectRepository` di `src/lib/storage/repository.ts`. Jadi saat siap production:
1. Buat proyek gratis di [supabase.com](https://supabase.com).
2. Aktifkan **GitHub OAuth** di *Authentication -> Providers -> GitHub* (dengan scope `repo` bila ingin baca private repo).
3. Buat tabel `projects`, `milestones`, `progress_updates`, dan `scope_requests` di PostgreSQL + aktifkan Row Level Security (RLS).
4. Buat file `src/lib/storage/supabase-store.ts` yang mengimplementasikan `ProjectRepository`, lalu tukar import di route handler.

### 1.3 Deploy ke Vercel & Pasang Domain
1. Login ke [vercel.com](https://vercel.com) -> **Add New Project** -> pilih repo `shipbrief`.
2. Masukkan environment variables dari `.env.example` (minimal `GITHUB_TOKEN` dan opsional `OPENAI_API_KEY`).
3. Klik **Deploy**.
4. Beli domain (misal `shipbrief.app` / `getshipbrief.com` di Porkbun / Cloudflare Registrar sekitar $10–$14/tahun) dan hubungkan di Vercel -> **Settings -> Domains**.

---

## Fase 2: Pasang Pembayaran Global dari Indonesia (Hari 3)

Jangan pakai Stripe langsung kalau belum punya perusahaan di AS. Gunakan **Merchant of Record (MoR)** — mereka yang mengurus pajak internasional (VAT/Sales Tax) secara otomatis dan mendukung pencairan ke Indonesia:

- **Opsi 1 (Rekomendasi DevTools): [Polar.sh](https://polar.sh)** — Fee rendah (4% + 40¢), sangat ramah developer/SaaS global.
- **Opsi 2: [Lemon Squeezy](https://lemonsqueezy.com)** — Populer untuk solo founder & produk digital.

### Langkah Setup Checkout:
1. Buat 2 produk di Polar.sh / Lemon Squeezy:
   - **ShipBrief Pro** — `$19 / month` (recurring subscription)
   - **ShipBrief Founding Lifetime** — `$49 one-time` (batasi kuota 30 pembeli pertama untuk urgensi!)
2. Ambil URL checkout masing-masing produk, lalu masukkan ke `.env`:
   - `NEXT_PUBLIC_POLAR_PRO_CHECKOUT_URL`
   - `NEXT_PUBLIC_POLAR_LIFETIME_CHECKOUT_URL`
3. Pasang link checkout tersebut di tombol Pricing (`src/features/landing/pricing-section.tsx`) dan tambahkan webhook endpoint `/api/webhooks/polar` untuk otomatis upgrade status user di Supabase.

---

## Fase 3: Siapkan Aset Jualan (Hari 4)

Sebelum promosi ke mana pun, buat **1 video demo berdurasi 35–45 detik** (pakai Screen Studio / Loom / OBS):
- **Detik 0–5:** Tunjukkan masalah — layar Slack/WhatsApp klien nanya *"Hey, any update? Also can we add one quick thing?"*
- **Detik 5–20:** Buka ShipBrief -> klik **Sync from GitHub** -> commit teknis langsung berubah jadi update klien yang bersih.
- **Detik 20–35:** Buka Client Portal (`/p/acme-commerce-revamp`) -> klien klik **Approve Milestone** dan lihat **Scope-Creep Guard** menampilkan estimasi `+$1,400 (+3 days)` lalu klik **Approve & Add to Scope**.
- **Detik 35–45:** Tunjukkan URL website kamu + teks *"Try free with any public GitHub repo."*

---

## Fase 4: Playbook Promosi & Tempat Jualan (Hari 5–30)

### Channel 1: Direct Outreach (Paling Cepat Dapat 5 Pembeli Pertama)
Target: **Freelance developer di Upwork/LinkedIn/X** dan **founder agensi kecil (2–10 orang)**. Kirim 10–15 pesan personal/hari (jangan copy-paste massal seperti bot):

> **Template DM / Email:**
>
> Hey [Name], saw your portfolio / agency work on [proyek mereka] — super clean builds.
>
> Quick question: how do you currently send weekly progress updates to non-technical clients without spending Friday writing emails or dealing with casual scope creep?
>
> I just built a tiny tool called ShipBrief that turns GitHub commits into a clean client portal with 1-click milestone sign-off and out-of-scope quotes. You can test it in 10 seconds with any public repo here: [link]
>
> Would love your brutal feedback — happy to give you a free Pro account if it's useful for your next client project.

---

### Channel 2: Reddit (Gratis, Traffic Target Sangat Tinggi)
Target subreddit: `r/freelance`, `r/webdev`, `r/SideProject`, `r/SaaS`, `r/agency`.
**Aturan emas Reddit:** Jangan jualan terang-terangan di judul. Ceritakan masalah nyata + pelajaran yang didapat, lalu baru sebutkan tools-nya.

> **Template Post (`r/SideProject` / `r/webdev`):**
>
> **Title:** I got tired of writing Friday client status emails and eating unpaid scope creep, so I built a GitHub-to-Client progress portal
>
> **Body:**
> Every freelance project I've done hits the same two headaches:
> 1. Non-technical clients don't understand GitHub/Jira, so they keep pinging "any update?"
> 2. Casual "can we also add X?" messages turn into 15 hours of free work.
>
> So I built **ShipBrief** — you connect a GitHub repo, it translates raw commits into plain-English business updates on a shareable client link (`/p/project-name`), lets clients click "Approve Milestone", and puts any extra feature request into an Out-of-Scope quote box before you write a single line of code.
>
> You can try the live translator on the homepage with any public GitHub repo (no signup required): [link]
>
> Would love honest feedback from other freelancers — what's missing that would make you actually send this to a paying client?

---

### Channel 3: Hacker News (`Show HN`)
Cocok banget karena audiensnya mayoritas developer & engineering founder global.

> **Title:** `Show HN: ShipBrief – Turn GitHub commits into client progress portals with scope guard`
>
> **First Comment:**
> Hi HN! I'm a frontend developer who built ShipBrief to scratch my own itch while working with non-technical freelance clients.
>
> Most agency portals (Bonsai, Assembly, etc.) are heavy and disconnected from GitHub, while GitHub analytics tools are built for engineering managers, not paying clients. ShipBrief sits in between:
> - Fetches commits/PRs and translates technical jargon into business-readable updates
> - Generates a clean, no-login client portal with 1-click milestone sign-off
> - Logs extra client requests as Out-of-Scope change orders with cost & timeline approval
>
> You can paste any public GitHub repo right on the landing page to test the translation without signing up. Happy to hear critique on the UX, pricing, or security model!

---

### Channel 4: X (Twitter) — Build in Public
Posting 1x sehari selama 2 minggu pertama dengan tagar/komunitas `#buildinpublic` dan `#indiehackers`:
- **Hari 1:** Video demo 35 detik (*"Built a tool that turns ugly git commits into client portals they actually understand"*)
- **Hari 3:** Screenshot fitur Scope-Creep Guard (*"How one button saves freelancers from doing $1,400 of unpaid extra work"*)
- **Hari 5:** Share cerita pengguna pertama / feedback yang masuk dan langsung kamu perbaiki dalam 2 jam.
- **Hari 7:** Launch di **Product Hunt** (siapkan 4 screenshot tajam, 1 video demo, dan promo Founding Lifetime `$49` khusus pengguna Product Hunt).

---

### Channel 5: Mesin Pertumbuhan Otomatis (Built-in Viral Loop)
Pada paket Free (`showBranding: true`), setiap portal klien memiliki badge kecil di bawah:
> *"Powered by ShipBrief — Build your own client portal free"*

Setiap kali 1 freelancer mengirim link portal ke 3 klien/partner mereka, aplikasi kamu mempromosikan dirinya sendiri tanpa biaya iklan.

---

## Target Realistis 30 Hari Pertama
- **Minggu 1:** Deploy live + pasang Polar.sh + dapatkan 20 orang mencoba live demo.
- **Minggu 2:** Dapatkan 5 freelancer memakai ShipBrief untuk proyek klien sungguhan (gratis/beta) & kumpulkan testimoni.
- **Minggu 3:** Launch di Hacker News, Reddit, dan Product Hunt dengan penawaran **Founding Lifetime $49**.
- **Minggu 4:** Target **5–10 pembeli pertama ($245–$490)** -> validasi tercapai -> lanjut scale fitur (private repo GitHub OAuth, custom domain, PDF weekly digest email, Slack/Webhook alerts).
