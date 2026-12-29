# Website Lapas Kelas IIA Ngaseman

## Fitur
- Website publik (`index.html`) dengan berita dari Cloud Firestore.
- CMS admin (`admin.html`) dengan Firebase Authentication, Firestore, dan Firebase Storage.
- Impor berita awal dari sumber berita terverifikasi melalui tombol **Impor Berita Terverifikasi** di CMS.
- Foto berita memakai URL gambar yang berasal dari artikel sumber yang sama, disertai kredit foto dan tautan sumber.
- Admin dapat mengedit berita impor, mengganti foto, atau menghapus berita.

## Berita awal yang disediakan
Paket ini memuat lima berita yang diringkas dari pemberitaan:
1. Radar Jember, 18 November 2026 — pembekalan peserta Pemagangan Nasional.
2. Radar Jember, 4 November 2026 — panen caisim untuk ketahanan pangan.
3. Radar Jember, 4 November 2026 — Kalapas menyapa warga binaan di blok hunian.
4. Radar Jember, 27 Oktober 2026 — penutupan Pelatihan Kepemimpinan Nasional.
5. Ditjenpas / Lapas Semarang, 11 Oktober 2026 — pemindahan warga binaan; sepuluh orang ditempatkan di Lapas Ngaseman.

Setiap berita memiliki URL artikel dan URL foto yang sesuai dengan artikel sumber. Berita kelima merupakan berita terkait penempatan di Ngaseman, bukan laporan kegiatan internal Lapas Ngaseman.

## Cara memasukkan berita ke Firebase
1. Pastikan Firebase project `lapas-ngaseman` aktif dan konfigurasi pada `firebase-config.js` sesuai project Anda.
2. Pastikan Firebase Authentication (Email/Password), Cloud Firestore, dan Firebase Storage telah diaktifkan.
3. Publikasikan `firestore.rules` dan `storage.rules` ke Firebase Console.
4. Pastikan akun admin sudah dibuat di Firebase Authentication dan dokumen `admins/{UID}` tersedia dengan `active: true` dan `role: "admin"`.
5. Deploy seluruh isi folder ini ke hosting (misalnya Vercel).
6. Buka `/admin.html`, login dengan akun admin.
7. Masuk menu **Kelola Berita**, lalu klik **Impor Berita Terverifikasi** dan konfirmasi.
8. CMS akan menambahkan berita yang belum ada ke koleksi `news`. Berita dengan ID impor yang sudah ada akan dilewati, sehingga perubahan yang sudah dilakukan admin tidak ditimpa.
9. Buka halaman utama dan periksa bagian Berita. Data publik diambil dari Firestore.

## Catatan foto dan hak penggunaan
Foto berita awal ditampilkan dari alamat gambar penerbit/sumber aslinya, bukan foto ilustrasi atau hasil pencarian yang tidak terkait. Kredit foto dan tautan artikel sumber ditampilkan pada kartu berita. Jika foto sumber tidak lagi tersedia atau penerbit membatasi hotlink, unduh foto melalui mekanisme yang diizinkan penerbit dan unggah ulang melalui CMS setelah memastikan hak penggunaan/izin publikasinya.

## Catatan Firebase
- `firebase-config.js` berisi konfigurasi web Firebase, bukan private key.
- Jangan pernah menambahkan service account private key ke file frontend.
- Firestore Rules membatasi penulisan berita untuk admin aktif. Pengunjung hanya dapat membaca berita dengan `status: "published"`.
- Foto yang diunggah admin melalui CMS disimpan ke Firebase Storage. Foto sumber pada berita impor awal tetap memakai URL sumber aslinya.
- Pastikan domain website tercantum pada Authorized domains di Firebase Authentication.

## Struktur utama
- `index.html` — website publik.
- `admin.html` — CMS admin.
- `firebase-config.js` — konfigurasi Firebase.
- `firebase-client.js` — inisialisasi Firebase.
- `seed-news.js` — data berita awal dan URL foto sumber.
- `firestore.rules`, `storage.rules` — aturan akses Firebase.
- `api/extract-image.js` — fungsi opsional untuk mengambil foto utama dari halaman artikel.


## Perbaikan status "Belum ada berita yang dipublikasikan"

Pada versi ini, berita awal di `seed-news.js` akan otomatis diimpor ke koleksi
`news` setelah administrator berhasil login dan lolos verifikasi dokumen
`admins/{UID}`. Admin tidak perlu menekan tombol impor secara manual.
Impor menggunakan ID dokumen tetap sehingga tidak membuat duplikat saat
admin login kembali. Setelah impor, CMS memuat ulang daftar berita.

Jika berita masih belum tampil:
1. Pastikan Firestore Database sudah dibuat pada project `lapas-ngaseman`.
2. Pastikan `firestore.rules` pada paket ini sudah dipublikasikan ke project.
3. Pastikan akun admin dapat login dan dokumen `admins/{UID}` memiliki
   `active: true` (Boolean) dan `role: "admin"`.
4. Buka `admin.html`, login, lalu lihat pesan hasil impor pada bagian status.
5. Periksa Console browser jika muncul `permission-denied` atau error jaringan.

Koleksi yang digunakan adalah `news`; setiap berita harus memiliki
`status: "published"` agar dapat dibaca oleh halaman publik. Firestore Rules
membatasi penulisan berita hanya untuk admin aktif. Jangan membuka akses tulis
Firestore kepada publik.


## Menggunakan foto dari Google Drive

Pada halaman Admin, tempel tautan berbagi Google Drive pada kolom foto dari tautan. Atur izin file menjadi **Siapa saja yang memiliki link — Pelihat**. Sistem mengubah tautan berbagi menjadi URL thumbnail agar dapat ditampilkan sebagai foto berita maupun foto pada editor konten website. Tautan langsung dari layanan gambar lain tetap dapat digunakan.


## Perbaikan penghapusan berita
- Login admin tidak lagi menjalankan impor berita awal secara otomatis.
- Saat berita dihapus, CMS mencatat penanda pada koleksi `deletedNews` dan menghapus dokumen berita dalam satu batch.
- Tombstone pada `deletedNews` membuat berita bawaan yang telah dihapus dilewati oleh fitur impor manual, sehingga tidak muncul kembali.
- Setelah memperbarui website, publikasikan ulang `firestore.rules` dari paket ini ke Firebase Console agar admin dapat membaca dan menulis koleksi `deletedNews`.
- Berita bawaan yang sebelumnya sempat muncul kembali karena perilaku versi lama perlu dihapus sekali lagi setelah versi baru dan rules diterapkan.


## Preview foto saat berita dibagikan ke WhatsApp dan media sosial

- Tautan berita menggunakan format `/berita/{ID_DOKUMEN}`.
- `vercel.json` mengarahkan rute tersebut ke `api/share.js`.
- Fungsi server mengambil dokumen berita yang berstatus `published` dari Firestore REST API, lalu menghasilkan metadata Open Graph dan Twitter Card (`og:title`, `og:description`, `og:image`, dan lainnya) di HTML awal. Cara ini diperlukan karena crawler WhatsApp dan media sosial umumnya tidak menjalankan JavaScript halaman.
- Saat tautan dibuka oleh pengunjung melalui browser, halaman metadata mengarahkan pengunjung ke halaman detail berita di website.
- Saat website dibuka dari localhost melalui Live Server, tombol berbagi tetap membuat tautan ke domain publik Vercel agar dapat diakses penerima.
- Untuk pengujian endpoint serverless secara lokal, gunakan `vercel dev`; Live Server saja tidak menjalankan fungsi di folder `api/` maupun rewrite pada `vercel.json`.
- Setelah deploy, gunakan URL berita baru dari tombol Bagikan. Preview lama pada WhatsApp dapat tersimpan di cache; gunakan Facebook Sharing Debugger untuk meminta crawler mengambil ulang metadata jika diperlukan.
