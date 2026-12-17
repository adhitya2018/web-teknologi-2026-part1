-- ============================================================================
-- Migrasi Tabel Customers & Users untuk Fitur Profil & Upload Image
-- ============================================================================

ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS gender VARCHAR(1) CHECK (gender IN ('M', 'F')),
  ADD COLUMN IF NOT EXISTS birthdate DATE,
  ADD COLUMN IF NOT EXISTS phone_number VARCHAR(30),
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS province VARCHAR(10) REFERENCES region(code),
  ADD COLUMN IF NOT EXISTS city VARCHAR(10) REFERENCES region(code);

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS image_url VARCHAR(255);
