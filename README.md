# SmartLibrary Frontend Final

Frontend React + Vite untuk project AI Smart Library System.

## Fitur

- Login & Register
- Dashboard statistik
- Katalog buku
- CRUD buku khusus ADMIN
- CRUD author khusus ADMIN
- CRUD kategori khusus ADMIN
- Peminjaman dan pengembalian buku
- AI Chat berbasis database buku
- AI rekomendasi buku
- Responsive UI untuk desktop/mobile

## Cara Menjalankan

Pastikan backend Spring Boot berjalan di:

```txt
http://localhost:8080
```

Jalankan frontend:

```bash
npm install
npm run dev
```

Buka:

```txt
http://localhost:5173
```

## Koneksi Backend

Default API:

```txt
http://localhost:8080/api
```

Bisa diganti lewat file `.env`:

```txt
VITE_API_URL=http://localhost:8080/api
```

## Urutan Demo Final Project

1. Register user baru.
2. Ubah role user jadi ADMIN lewat database:

```sql
UPDATE users SET role='ADMIN' WHERE email='email_kamu@mail.com';
```

3. Login ulang.
4. Tambah kategori.
5. Tambah author.
6. Tambah buku.
7. Test katalog buku.
8. Test peminjaman.
9. Test AI Chat:

```txt
buku tentang AI yang tersedia?
```

10. Test AI rekomendasi.
