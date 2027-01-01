-- Dijalankan otomatis tiap server menyala (aman diulang, tidak menghapus data).
-- Kunci ini mencegah dua instance menjalankan perubahan skema bersamaan.
SELECT pg_advisory_xact_lock(727001);

-- Kategori proyek. Web dan Alat hanya dimasukkan saat tabel pertama kali dibuat,
-- supaya kategori yang sudah dihapus lewat admin tidak muncul lagi.
DO $$ BEGIN
  IF to_regclass('kategori') IS NULL THEN
    CREATE TABLE kategori (
      id       SERIAL PRIMARY KEY,
      nama_id  TEXT NOT NULL UNIQUE,
      nama_en  TEXT NOT NULL DEFAULT '',
      dibuat   TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX kategori_nama_unik ON kategori (lower(nama_id));
    INSERT INTO kategori (nama_id, nama_en) VALUES ('Web', 'Web'), ('Alat', 'Hardware');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS proyek (
  id        SERIAL PRIMARY KEY,
  nama_id   TEXT NOT NULL,
  nama_en   TEXT NOT NULL DEFAULT '',
  kat       TEXT NOT NULL DEFAULT 'Web',
  foto      TEXT[] NOT NULL DEFAULT '{}',
  demo      TEXT NOT NULL DEFAULT '',
  kode      TEXT NOT NULL DEFAULT '',
  tek       TEXT NOT NULL DEFAULT '',
  ket_id    TEXT NOT NULL DEFAULT '',
  ket_en    TEXT NOT NULL DEFAULT '',
  dibuat    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- proyek.kat menunjuk ke kategori. Ganti nama kategori ikut mengubah proyek;
-- kategori yang masih dipakai tidak bisa dihapus.
ALTER TABLE proyek DROP CONSTRAINT IF EXISTS proyek_kat_check;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'proyek_kat_fk' AND conrelid = 'proyek'::regclass) THEN
    ALTER TABLE proyek ADD CONSTRAINT proyek_kat_fk FOREIGN KEY (kat)
      REFERENCES kategori (nama_id) ON UPDATE CASCADE ON DELETE RESTRICT;
  END IF;
END $$;

-- Penanda projek unggulan. Hanya saat kolom pertama kali dibuat, KelasKu dan KebunGeng ditandai.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'proyek' AND column_name = 'unggulan') THEN
    ALTER TABLE proyek ADD COLUMN unggulan BOOLEAN NOT NULL DEFAULT false;
    UPDATE proyek SET unggulan = true WHERE id IN (
      SELECT min(id) FROM proyek WHERE nama_id LIKE 'KelasKu%' OR nama_id LIKE 'KebunGeng%' GROUP BY split_part(nama_id, ' ', 1));
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS penghargaan (
  id            SERIAL PRIMARY KEY,
  judul_id      TEXT NOT NULL,
  judul_en      TEXT NOT NULL DEFAULT '',
  peringkat_id  TEXT NOT NULL DEFAULT '',
  peringkat_en  TEXT NOT NULL DEFAULT '',
  pemberi_id    TEXT NOT NULL DEFAULT '',
  pemberi_en    TEXT NOT NULL DEFAULT '',
  tahun         TEXT NOT NULL,
  medali        TEXT NOT NULL DEFAULT 'mutiara' CHECK (medali IN ('emas', 'perak', 'perunggu', 'mutiara')),
  ket_id        TEXT NOT NULL DEFAULT '',
  ket_en        TEXT NOT NULL DEFAULT '',
  tautan        TEXT NOT NULL DEFAULT '',
  dibuat        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Peta keahlian. zona = id zona kedalaman (lihat `zona` di src/data.js), level = tingkat penguasaan 1-5.
CREATE TABLE IF NOT EXISTS keahlian (
  id      SERIAL PRIMARY KEY,
  nama    TEXT NOT NULL,
  zona    TEXT NOT NULL DEFAULT 'cahaya' CHECK (zona IN ('cahaya', 'senja', 'tengah', 'abisal')),
  level   INTEGER NOT NULL DEFAULT 3 CHECK (level BETWEEN 1 AND 5),
  dibuat  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Pengalaman. poin_id dan poin_en dipasangkan menurut urutan (poin ke-1 Indonesia = poin ke-1 English).
CREATE TABLE IF NOT EXISTS pengalaman (
  id         SERIAL PRIMARY KEY,
  peran_id   TEXT NOT NULL,
  peran_en   TEXT NOT NULL DEFAULT '',
  tempat_id  TEXT NOT NULL,
  tempat_en  TEXT NOT NULL DEFAULT '',
  lokasi_id  TEXT NOT NULL DEFAULT '',
  lokasi_en  TEXT NOT NULL DEFAULT '',
  mulai_id   TEXT NOT NULL DEFAULT '',
  mulai_en   TEXT NOT NULL DEFAULT '',
  selesai_id TEXT NOT NULL DEFAULT '',
  selesai_en TEXT NOT NULL DEFAULT '',
  poin_id    TEXT[] NOT NULL DEFAULT '{}',
  poin_en    TEXT[] NOT NULL DEFAULT '{}',
  tek        TEXT[] NOT NULL DEFAULT '{}',
  foto       TEXT[] NOT NULL DEFAULT '{}',
  dibuat     TIMESTAMPTZ NOT NULL DEFAULT now()
);
