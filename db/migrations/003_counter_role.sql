-- Hisoblovchi: omborga kelgan va ketgan mahsulotni yozadi
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'hisoblovchi';
ALTER TYPE stock_reason ADD VALUE IF NOT EXISTS 'receive';
ALTER TYPE stock_reason ADD VALUE IF NOT EXISTS 'issue';
