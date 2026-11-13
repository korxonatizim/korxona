-- Admin .env dagi login bilan kiradi, telefoni bo'lmasligi mumkin
ALTER TABLE users ALTER COLUMN phone DROP NOT NULL;
ALTER TABLE users ADD COLUMN login text UNIQUE;
ALTER TABLE users ADD CONSTRAINT users_identity CHECK (phone IS NOT NULL OR login IS NOT NULL);

-- image_url: rasm yoki katalogdagi tayyor belgi nomi
UPDATE products SET image_url = v.glyph
FROM (VALUES ('P-001', 'olma'), ('P-002', 'sut'), ('P-003', 'non'), ('P-004', 'tuxum'),
             ('P-005', 'guruch'), ('P-006', 'banan'), ('P-007', 'pomidor'), ('P-008', 'yog')) AS v (sku, glyph)
WHERE products.sku = v.sku;
