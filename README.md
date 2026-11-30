# WiFi Windri

Prototipe aplikasi web untuk operasional, informasi publik, dan layanan pelanggan WiFi Windri.

## Continuous Delivery

Workflow **Continuous Delivery** di GitHub Actions dijalankan manual dari `main`
untuk prototipe dengan data sintetis. CI dan Playwright harus lulus pada commit
yang sama. Setelan Vercel melewati build dari Git dan menonaktifkan pemasangan
domain otomatis. Pertahankan perlindungan URL kandidat di Vercel.

1. Sebelum rilis, verifikasi `VERCEL_DEPLOY_TOKEN` dan `VERCEL_SMOKE_TOKEN` tersedia
   sebagai secret environment GitHub `production`. Yang pertama memberi akses
   deploy ke tim Vercel dan yang kedua memberi akses pengujian ke URL kandidat
   yang terlindungi. Batasi token deploy lama di tingkat repositori sebelum aktivasi.
2. Operator memasukkan SHA lengkap dari `main` dan ID deployment produksi yang
   sedang melayani trafik. Untuk rilis pertama, gunakan `none` hanya setelah
   Owner menyetujui rencana pemulihan tanpa deployment pendahulu. Owner
   menyetujui run di environment `production` dengan komentar
   `GO <sha> wifi-windri/winry <id-atau-none>`. Persetujuan berlaku pada run
   pertama dengan batas 24 jam sejak dispatch.
3. Workflow menyiapkan artefak produksi tanpa mengalihkan domain, memeriksa
   proteksi dan halaman smoke pada kandidat, lalu mempromosikan ID deployment
   yang sama. Ringkasan run mencatat SHA, ID kandidat, ID sebelumnya, dan hasil
   verifikasi domain produksi.

### Pemulihan

Jika promosi atau verifikasi gagal, periksa alias produksi dan status deployment
di Vercel sebelum mengulang tindakan. Jika alias sudah beralih dan pemeriksaan
produksi gagal, minta otorisasi Owner untuk **Instant Rollback** di Vercel ke ID
sebelumnya dari ringkasan run. Gunakan ID yang masih kompatibel dengan data dan
konfigurasi yang aktif. Verifikasi alias dan halaman smoke setelah pemulihan.
Rollback aplikasi tidak memulihkan database atau storage. Untuk rilis pertama,
terapkan mitigasi yang telah disetujui Owner dan verifikasi hasilnya sebelum
merencanakan rilis perbaikan.
