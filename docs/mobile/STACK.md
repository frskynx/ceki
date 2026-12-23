# Mobile v2 — Stack decision

Status: approved in chat session 2026-12-23; diselaraskan dengan `ARCHITECTURE.md` pada 2026-12-23.
Dokumen ini ringkasan keputusan stack. Detail modul, API, skema, deployment, dan batas ada di [`ARCHITECTURE.md`](./ARCHITECTURE.md); aturan main ada di [`RULES_V2.md`](../../RULES_V2.md); perilaku/desain mengikuti [`FLOWS.md`](./FLOWS.md) dan [`DESIGN.md`](./DESIGN.md).

## Monorepo

- Branch `mobile` adalah produk v2; web v1 dipertahankan di branch `web-v1` dan tag `v1.0-web`.
- Workspace: `packages/engine` (domain murni, constants, types, reducer, views, scoring, bot policy helpers), `packages/shared` (DTO API, kode error, transport view), `apps/server` (Fastify 5), `apps/mobile` (React Native + Expo), `docs/mobile`, `design`, `fixtures`, `scripts`.
- Engine tidak mengimpor server, React Native, atau modul Node; shared tidak memuat aturan domain.

## Client

- React Native + Expo (SDK stabil terbaru; SDK 59 per 2026-12-16), Expo Router, TypeScript strict.
- CNG: `android/` dan `ios/` tidak dikomit; prebuild dilakukan saat build.
- UI native Android portrait, bukan WebView. React Native StyleSheet + tokens di `apps/mobile/src/theme/tokens.ts`; tanpa Tailwind/NativeWind.
- Font Lilita One, Nunito, JetBrains Mono dibundel lokal (OFL).
- Pustaka: `react-native-gesture-handler`, `react-native-reanimated`, `expo-haptics`, `expo-font`, `expo-secure-store`, `react-native-sse`, `@react-native-async-storage/async-storage`, `react-native-safe-area-context`.
- Test: Jest + React Native Testing Library. Latihan Lawan AI berjalan lokal memakai engine murni (Easy, tanpa room, tanpa timer, riwayat lokal).
- Distribusi: APK release Android dibangun GitHub Actions, dilampirkan ke GitHub Release, dipasang sideload; keystore hanya di GitHub Secrets; `versionCode` naik; tanpa Play Store/iOS.

## Server

- Fastify 5 + TypeScript di Node 24 LTS, dalam `apps/server`.
- SQLite lokal memakai `node:sqlite` (stabil sejak Node 24.2), WAL, transaksi; tanpa managed DB. Event log adalah sumber kebenaran; skor/riwayat diturunkan, bukan total tersimpan.
- Realtime: SSE server→klien (`react-native-sse` di aplikasi) dan POST JSON klien→server. Maksimal satu room aktif.
- Auth: Google OAuth/OIDC saja dengan auto-register; sesi bearer token di `expo-secure-store`, di-hash di server; verifikasi Google ID token/JWKS di server. Tamu hanya untuk Lawan AI dan Custom Room; tamu melihat riwayat identitas tamunya; Google boleh Custom Room + riwayat (Online publik ditunda); tidak ada merge tamu→Google di v1.
- Jaringan keluar server hanya ke endpoint verifikasi Google OAuth/OIDC. Klien hanya ke API Ceki dan alur login Google; font/aset lokal, tanpa analytics.
- Aturan hostless, timer 90 detik, bot pengganti, takeover, dan aturan riwayat mengikuti `RULES_V2.md` dan `ARCHITECTURE.md`.

## Hosting

- Oracle Cloud Always Free ARM VM: Ampere A1 dalam batas Always Free (1.500 OCPU-hours + 9.000 GB-hours/bulan ≈ 2 OCPU/12 GB kontinu untuk 1–2 VM), 200 GB block storage total, 10 TB egress/bulan; verifikasi kartu dan batas kapasitas berlaku.
- Ubuntu LTS, systemd service, server bind `127.0.0.1:8787`, HTTPS via Cloudflare Tunnel atau Caddy dengan domain yang sudah ada.
- Fallback: Google Cloud e2-micro Always Free (US region, 1 GB RAM, egress ketat). APK tidak pernah dilayani dari VM; APK selalu di GitHub Releases.
- Biaya bulanan nol.

## Referensi

- Oracle Cloud Free Tier — https://www.oracle.com/cloud/free/
- Expo SDK 59 docs — https://docs.expo.dev/versions/v59.0.0/
- Node.js 24 `node:sqlite` — https://nodejs.org/api/sqlite.html
- `react-native-sse` — https://www.npmjs.com/package/react-native-sse
- skills.sh: `vercel-labs/agent-skills@vercel-react-native-skills` dan `expo/skills` (`building-native-ui`, `native-data-fetching`) ditinjau sebagai panduan saja, bukan dependensi proyek.
