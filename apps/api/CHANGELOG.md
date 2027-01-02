# Changelog

## [1.0.0](https://github.com/jeffreycahyono/sakura/compare/api-v0.7.1...api-v1.0.0) (2027-01-02)

### ⚠ BREAKING CHANGES

* Upgrade postgres 16 to 17

### Bug Fixes

* Upgrade postgres 16 to 17 ([ae1f138](https://github.com/jeffreycahyono/sakura/commit/ae1f138028b7f4cf2fdaf5eba40bd016a108fbb1))

## [0.7.1](https://github.com/jeffreycahyono/sakura/compare/api-v0.7.0...api-v0.7.1) (2027-01-02)

### Bug Fixes

* install postgresql17-client instead of postgresql16-client because node:22-alpine (Alpine 3.25.1) no longer ships postgresql16-client ([075b299](https://github.com/jeffreycahyono/sakura/commit/075b299f1bbfc66769fd996da6c3a7f5185e0c08))

## [0.7.0](https://github.com/jeffreycahyono/sakura/compare/api-v0.6.0...api-v0.7.0) (2027-01-02)

### Features

* **cli:** Build CLI database management utility ([f212292](https://github.com/jeffreycahyono/sakura/commit/f212292eabac1c84c2d13b9d34820862bd5e149c))
* **docs:** Build complete swagger best practices ([7f32d9b](https://github.com/jeffreycahyono/sakura/commit/7f32d9bf8f8785d1f30ae61d631a8791e75464cf))

### Internal Workspace Dependencies

* **`@sakura/db`**: `0.4.0` → `0.5.0` (db-v0.5.0, minor)

## [0.6.0](https://github.com/jeffreycahyono/sakura/compare/api-v0.5.0...api-v0.6.0) (2027-01-01)

### Features

* Domain 3: Master Kurikulum, Katalog Buku & Daftar Isi Submateri ([b015253](https://github.com/jeffreycahyono/sakura/commit/b01525335336b677a04dc37a252f701e7cd7e52d))

### Internal Workspace Dependencies

* **`@sakura/db`**: `0.3.1` → `0.4.0` (db-v0.4.0, minor)
* **`@sakura/shared`**: `0.3.1` → `0.4.0` (shared-v0.4.0, minor)

## [0.5.0](https://github.com/jeffreycahyono/sakura/compare/api-v0.4.1...api-v0.5.0) (2027-01-01)

### Features

* display app and live API versions in footer across apps ([c34b912](https://github.com/jeffreycahyono/sakura/commit/c34b912462c9d7573f25f7bf5791ab8d078c0621))

## [0.4.1](https://github.com/jeffreycahyono/sakura/compare/api-v0.4.0...api-v0.4.1) (2027-01-01)

### Bug Fixes

* full branding string SAKURA: Sistem Administrasi, Kurikulum, Ujian, Rapor & Absensi untuk Sakamoto Center ([b5f8846](https://github.com/jeffreycahyono/sakura/commit/b5f8846aab6ea6b50d895e7c54c3c1f237647f0e))

### Internal Workspace Dependencies

* **`@sakura/db`**: `0.3.0` → `0.3.1` (db-v0.3.1, patch)
* **`@sakura/shared`**: `0.3.0` → `0.3.1` (shared-v0.3.1, patch)

## [0.4.0](https://github.com/jeffreycahyono/sakura/compare/api-v0.3.0...api-v0.4.0) (2026-12-31)

### Features

* parents-pwa, magic link login, google oauth, WA OTP ([9502456](https://github.com/jeffreycahyono/sakura/commit/9502456fd19d66f411b705cf230c4f1050af8e4a))

### Internal Workspace Dependencies

* **`@sakura/db`**: `0.2.0` → `0.3.0` (db-v0.3.0, minor)
* **`@sakura/shared`**: `0.2.0` → `0.3.0` (shared-v0.3.0, minor)

## [0.3.0](https://github.com/jeffreycahyono/sakura/compare/api-v0.2.0...api-v0.3.0) (2026-12-31)

### Features

* Akses cepat Orang Tua & Guru dari tabel dan detail siswa & Mengganti kolom "Jumlah Anak" menjadi "Nama Anak" di tabel orang tua ([c59a307](https://github.com/jeffreycahyono/sakura/commit/c59a307bda2f07c7f874e35b50e5b829bb7c18d7))
* domain 2 - Master Orang Tua, Siswa, UPT & Mutasi Cabang ([8767576](https://github.com/jeffreycahyono/sakura/commit/8767576cfce28091c570d558fdd883b4b43e4249))
* Multi-Login Orang Tua (parents + parent_members) ([0accf9f](https://github.com/jeffreycahyono/sakura/commit/0accf9f0033974a3545524e6129eb6ebbb2473a8))
* Sinkronisasi Data Siswa google sheets dan file upload ([7853e1c](https://github.com/jeffreycahyono/sakura/commit/7853e1cd8f25830810b43e26bf06ba3c5e50f48d))
* WAHA whatsapp integration ([7b5e445](https://github.com/jeffreycahyono/sakura/commit/7b5e445d5c108975c112d4538b57fa621be972dc))

### Internal Workspace Dependencies

* **`@sakura/db`**: `0.1.1` → `0.2.0` (db-v0.2.0, minor)
* **`@sakura/shared`**: `0.1.0` → `0.2.0` (shared-v0.2.0, minor)

## [0.2.0](https://github.com/jeffreycahyono/sakura/compare/5633f7b98c6d34c99c21187e0f4aab9cea21217c...api-v0.2.0) (2026-12-30)

### Features

* Disabled password login ([6f17be1](https://github.com/jeffreycahyono/sakura/commit/6f17be1365c026a43bd7309101b0a91aecbb781e))

### Bug Fixes

*  Better Auth pool startup option oauth google worked ([5e4be1f](https://github.com/jeffreycahyono/sakura/commit/5e4be1fe9942e59727fba29a5e6c7988bb95ebea))
* **api:** auto account linking ([aa861d2](https://github.com/jeffreycahyono/sakura/commit/aa861d2f612c381f35dec444080068a895929a06))

### Internal Workspace Dependencies

* **`@sakura/db`**: `0.1.0` → `0.1.1` (db-v0.1.1, patch)
