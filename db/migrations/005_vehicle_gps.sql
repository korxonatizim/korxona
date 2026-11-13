-- Transport turlari va buyurtma manzilining GPS koordinatalari
ALTER TYPE vehicle_type RENAME VALUE 'mashina' TO 'yengil_mashina';
ALTER TYPE vehicle_type ADD VALUE IF NOT EXISTS 'yuk_mashina';
ALTER TABLE orders ADD COLUMN delivery_lat numeric(9, 6) CHECK (delivery_lat BETWEEN -90 AND 90);
ALTER TABLE orders ADD COLUMN delivery_lng numeric(9, 6) CHECK (delivery_lng BETWEEN -180 AND 180);
