# Website Lapas Kelas IIA Ngaseman

## Isi paket

- `index.html` — website publik dan bagan organisasi.
- `admin.html` — CMS untuk membuat berita, mengunggah foto, dan memperbarui konten website.
- `firebase-client.js` dan `firebase-config.js` — koneksi aplikasi ke Firebase.
- `firestore.rules` dan `storage.rules` — aturan akses Firestore dan Firebase Storage.
- `api/extract-image.js` — fitur opsional untuk mencari foto utama dari halaman artikel.

## Berita dan foto

Petugas dapat memilih foto dari perangkat atau menyeretnya ke area unggah pada CMS. Foto JPEG, PNG, dan WebP akan dikecilkan di browser hingga maksimal 1.200 piksel, dioptimalkan sebagai WebP atau JPEG, lalu disimpan di Firebase Storage. Foto awal dibatasi 20 MB. URL gambar dan URL artikel tetap tersedia untuk foto yang di-host di situs lain.

Untuk mengaktifkan unggah foto, Firebase Storage harus aktif dan aturan pada `storage.rules` perlu dipublikasikan ke project Firebase. Login CMS memakai Firebase Authentication; akun admin harus memiliki dokumen `admins/{UID}` dengan `active: true` dan `role: "admin"`.

## Hosting

Unggah isi folder ini ke root website. Fitur CMS publikasi berita dan unggah foto memakai Firebase. Tombol pencarian foto otomatis dari artikel memakai fungsi `api/extract-image.js` dan memerlukan hosting yang mendukung fungsi serverless Vercel. Jika hosting tidak mendukung fungsi tersebut, petugas masih dapat mengunggah foto langsung atau menempel URL gambar.

Setelah perubahan dipasang, pastikan domain website diizinkan pada pengaturan Firebase Authentication. Perbarui aturan Firebase hanya jika aturan di project belum sesuai dengan file aturan yang disertakan.

## Struktur organisasi

Nama jabatan, nama pejabat, gelar, dan NIP pada halaman publik ditranskripsikan dari foto papan organisasi yang diberikan. Cocokkan kembali dengan daftar pejabat atau dokumen terbaru sebelum publikasi.
