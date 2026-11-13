-- Korxona: PostgreSQL ma'lumotlar bazasi sxemasi
-- Bo'sh bazada pgAdmin > Query Tool orqali bir marta ishga tushiriladi.
-- Summalar butun so'mda (bigint), vaqtlar timestamptz.

BEGIN;

/* ---------- Turlar ---------- */
CREATE TYPE user_role AS ENUM ('mijoz', 'admin', 'rahbar', 'yetkazuvchi');
CREATE TYPE vehicle_type AS ENUM ('mototsikl', 'velosiped', 'mashina');
CREATE TYPE verification_purpose AS ENUM ('register', 'reset');
CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'used');
CREATE TYPE order_status AS ENUM ('review', 'confirmed', 'onway', 'delivered', 'cancelled');
CREATE TYPE payment_method AS ENUM ('card', 'payme', 'click');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'refunded', 'failed');
CREATE TYPE stock_reason AS ENUM ('order', 'cancel', 'refill', 'adjust');
CREATE TYPE thread_status AS ENUM ('open', 'closed');

/* ---------- Umumiy trigger: updated_at ---------- */
CREATE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

/* ---------- Korxona: bitta qator ---------- */
CREATE TABLE company (
  id           boolean PRIMARY KEY DEFAULT true CHECK (id),
  name         text NOT NULL,
  description  text,
  phone        text,
  address      text,
  logo_url     text,
  delivery_fee bigint NOT NULL DEFAULT 12000 CHECK (delivery_fee >= 0),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
CREATE TRIGGER company_updated BEFORE UPDATE ON company FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/* ---------- Foydalanuvchilar: 4 ta rol ---------- */
CREATE TABLE users (
  id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  phone             text NOT NULL UNIQUE CHECK (phone ~ '^\+998[0-9]{9}$'),
  phone_verified_at timestamptz,
  telegram_id       bigint UNIQUE,
  password_hash     text NOT NULL,
  full_name         text NOT NULL CHECK (length(trim(full_name)) >= 2),
  role              user_role NOT NULL DEFAULT 'mijoz',
  vehicle           vehicle_type,
  is_active         boolean NOT NULL DEFAULT true,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT users_vehicle_by_role CHECK (role = 'yetkazuvchi' OR vehicle IS NULL)
);
CREATE INDEX users_role_idx ON users (role);
CREATE TRIGGER users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Telegram bot orqali raqamni tasdiqlash (SMS o'rniga)
CREATE TABLE phone_verifications (
  id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code              text NOT NULL UNIQUE,
  purpose           verification_purpose NOT NULL,
  status            verification_status NOT NULL DEFAULT 'pending',
  phone             text,
  telegram_id       bigint,
  resume_token_hash text UNIQUE,
  expires_at        timestamptz NOT NULL,
  verified_at       timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX phone_verifications_telegram_idx ON phone_verifications (telegram_id, status);

CREATE TABLE sessions (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sessions_user_idx ON sessions (user_id);

CREATE TABLE addresses (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  address    text NOT NULL CHECK (length(trim(address)) >= 8),
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX addresses_user_idx ON addresses (user_id);
CREATE UNIQUE INDEX addresses_one_default ON addresses (user_id) WHERE is_default;

/* ---------- Mahsulotlar va ombor ---------- */
CREATE TABLE categories (
  id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);

CREATE TABLE products (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category_id bigint REFERENCES categories (id) ON DELETE SET NULL,
  sku         text NOT NULL UNIQUE,
  name        text NOT NULL CHECK (length(trim(name)) >= 2),
  description text,
  unit        text NOT NULL DEFAULT 'dona',
  price       bigint NOT NULL CHECK (price > 0),
  stock       integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  min_stock   integer NOT NULL DEFAULT 0 CHECK (min_stock >= 0),
  image_url   text,
  is_active   boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX products_name_key ON products (lower(name));
CREATE TRIGGER products_updated BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE cart_items (
  user_id    bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  product_id bigint NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  qty        integer NOT NULL CHECK (qty > 0),
  added_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_id)
);

/* ---------- Buyurtmalar ---------- */
CREATE TABLE orders (
  id            bigint GENERATED BY DEFAULT AS IDENTITY (START WITH 1001) PRIMARY KEY,
  customer_id   bigint NOT NULL REFERENCES users (id),
  status        order_status NOT NULL DEFAULT 'review',
  courier_id    bigint REFERENCES users (id),
  -- 0 tayinlangan, 1 qabul qilindi, 2 yo'lda, 3 yetkazildi
  delivery_step smallint CHECK (delivery_step BETWEEN 0 AND 3),
  recipient     text NOT NULL,
  phone         text NOT NULL,
  address       text NOT NULL,
  subtotal      bigint NOT NULL CHECK (subtotal >= 0),
  delivery_fee  bigint NOT NULL CHECK (delivery_fee >= 0),
  total         bigint GENERATED ALWAYS AS (subtotal + delivery_fee) STORED,
  created_at    timestamptz NOT NULL DEFAULT now(),
  confirmed_at  timestamptz,
  assigned_at   timestamptz,
  accepted_at   timestamptz,
  onway_at      timestamptz,
  delivered_at  timestamptz,
  cancelled_at  timestamptz,
  cancelled_by  bigint REFERENCES users (id),
  cancel_reason text,
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT orders_step_needs_courier CHECK (delivery_step IS NULL OR courier_id IS NOT NULL),
  CONSTRAINT orders_onway_has_courier CHECK (status NOT IN ('onway', 'delivered') OR courier_id IS NOT NULL)
);
CREATE INDEX orders_customer_idx ON orders (customer_id, created_at DESC);
CREATE INDEX orders_status_idx ON orders (status, created_at DESC);
CREATE INDEX orders_courier_idx ON orders (courier_id, status) WHERE courier_id IS NOT NULL;
CREATE TRIGGER orders_updated BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Buyurtmaga faqat faol yetkazuvchi tayinlanadi
CREATE FUNCTION check_order_courier() RETURNS trigger AS $$
BEGIN
  IF NEW.courier_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = NEW.courier_id AND u.role = 'yetkazuvchi' AND u.is_active
  ) THEN
    RAISE EXCEPTION 'Faol yetkazuvchi emas' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER orders_courier_check BEFORE INSERT OR UPDATE OF courier_id ON orders
  FOR EACH ROW EXECUTE FUNCTION check_order_courier();

-- Nom va narx buyurtma paytidagi holatda saqlanadi: mahsulot keyin o'zgarsa ham chek o'zgarmaydi
CREATE TABLE order_items (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id   bigint NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  product_id bigint NOT NULL REFERENCES products (id),
  name       text NOT NULL,
  unit       text NOT NULL,
  price      bigint NOT NULL CHECK (price > 0),
  qty        integer NOT NULL CHECK (qty > 0),
  line_total bigint GENERATED ALWAYS AS (price * qty) STORED,
  UNIQUE (order_id, product_id)
);
CREATE INDEX order_items_product_idx ON order_items (product_id);

CREATE TABLE payments (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id    bigint NOT NULL UNIQUE REFERENCES orders (id) ON DELETE CASCADE,
  method      payment_method NOT NULL,
  status      payment_status NOT NULL DEFAULT 'pending',
  amount      bigint NOT NULL CHECK (amount > 0),
  receipt_no  text NOT NULL UNIQUE,
  provider_id text UNIQUE,
  card_brand  text,
  card_last4  char(4) CHECK (card_last4 ~ '^[0-9]{4}$'),
  paid_at     timestamptz,
  refunded_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Ombordagi har bir o'zgarish tarixi
CREATE TABLE stock_movements (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id bigint NOT NULL REFERENCES products (id),
  delta      integer NOT NULL CHECK (delta <> 0),
  reason     stock_reason NOT NULL,
  order_id   bigint REFERENCES orders (id),
  user_id    bigint REFERENCES users (id),
  note       text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX stock_movements_product_idx ON stock_movements (product_id, created_at DESC);

/* ---------- Qo'llab-quvvatlash: mijoz va admin suhbati ---------- */
CREATE TABLE support_threads (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id     bigint NOT NULL UNIQUE REFERENCES users (id) ON DELETE CASCADE,
  status          thread_status NOT NULL DEFAULT 'open',
  last_message_at timestamptz NOT NULL DEFAULT now(),
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX support_threads_status_idx ON support_threads (status, last_message_at DESC);

CREATE TABLE support_messages (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  thread_id  bigint NOT NULL REFERENCES support_threads (id) ON DELETE CASCADE,
  sender_id  bigint NOT NULL REFERENCES users (id),
  body       text NOT NULL CHECK (length(trim(body)) > 0 AND length(body) <= 4000),
  read_at    timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX support_messages_thread_idx ON support_messages (thread_id, created_at);

/* ---------- Rahbar statistikasi ---------- */
-- Daromadga faqat bekor qilinmagan va to'langan buyurtmalar kiradi
CREATE VIEW v_daily_sales AS
SELECT (p.paid_at AT TIME ZONE 'Asia/Tashkent')::date AS day,
       count(*)      AS orders,
       sum(o.total)  AS revenue
FROM orders o
JOIN payments p ON p.order_id = o.id
WHERE p.status = 'paid' AND o.status <> 'cancelled'
GROUP BY 1;

CREATE VIEW v_product_sales AS
SELECT i.product_id, i.name,
       sum(i.qty)        AS qty_sold,
       sum(i.line_total) AS revenue
FROM order_items i
JOIN orders o ON o.id = i.order_id
JOIN payments p ON p.order_id = o.id
WHERE p.status = 'paid' AND o.status <> 'cancelled'
GROUP BY 1, 2;

CREATE VIEW v_low_stock AS
SELECT id AS product_id, sku, name, stock, min_stock
FROM products
WHERE is_active AND stock <= min_stock;

CREATE VIEW v_courier_stats AS
SELECT u.id AS courier_id, u.full_name,
       count(o.id) FILTER (WHERE o.status = 'delivered')            AS delivered,
       count(o.id) FILTER (WHERE o.status IN ('confirmed', 'onway')) AS active,
       avg(o.delivered_at - o.assigned_at)                           AS avg_delivery_time
FROM users u
LEFT JOIN orders o ON o.courier_id = u.id
WHERE u.role = 'yetkazuvchi'
GROUP BY 1, 2;

COMMIT;
