-- stock: ombordagi jami miqdor; sale_stock: admin mijozlarga ajratgan qismi
ALTER TABLE products ADD COLUMN sale_stock integer NOT NULL DEFAULT 0;
UPDATE products SET sale_stock = stock WHERE is_published;
ALTER TABLE products ADD CONSTRAINT products_sale_stock CHECK (sale_stock >= 0 AND sale_stock <= stock);
-- Mahsulot aslida qachon kelgani yoki ketgani
ALTER TABLE stock_movements ADD COLUMN happened_at timestamptz;
