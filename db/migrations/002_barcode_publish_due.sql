-- Shtrix-kod, mijozlarga chiqarish va yetkazish muddati
ALTER TABLE products ADD COLUMN barcode text UNIQUE CHECK (barcode ~ '^[0-9]{8,14}$');
-- Yangi mahsulot yashirin bo'ladi, admin ombordan mijozlarga chiqaradi
ALTER TABLE products ADD COLUMN is_published boolean NOT NULL DEFAULT false;
CREATE INDEX products_published_idx ON products (id) WHERE is_published AND is_active;
ALTER TABLE orders ADD COLUMN delivery_due timestamptz;
