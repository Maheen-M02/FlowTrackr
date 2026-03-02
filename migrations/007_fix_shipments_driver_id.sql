-- Migration: Fix shipments table driver_id type
-- Change driver_id from UUID to INTEGER to match drivers table

-- Drop existing shipments table if it exists (since it's empty)
DROP TABLE IF EXISTS shipments CASCADE;

-- Recreate shipments table with correct driver_id type
CREATE TABLE IF NOT EXISTS shipments (
  shipment_id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  driver_id INTEGER NOT NULL REFERENCES drivers(driver_id) ON DELETE RESTRICT,
  pickup_address TEXT NOT NULL,
  drop_address TEXT NOT NULL,
  pickup_lat DECIMAL(10, 8) NOT NULL DEFAULT 0,
  pickup_lng DECIMAL(11, 8) NOT NULL DEFAULT 0,
  drop_lat DECIMAL(10, 8) NOT NULL DEFAULT 0,
  drop_lng DECIMAL(11, 8) NOT NULL DEFAULT 0,
  status VARCHAR(50) NOT NULL DEFAULT 'CREATED',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT shipments_status_check CHECK (status IN ('CREATED', 'ACCEPTED', 'IN_TRANSIT', 'DELIVERED', 'COMPLETED'))
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_shipments_order_id ON shipments(order_id);
CREATE INDEX IF NOT EXISTS idx_shipments_driver_id ON shipments(driver_id);
CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status);

-- Enable RLS
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own shipments"
  ON shipments FOR SELECT
  USING (
    driver_id IN (
      SELECT driver_id FROM drivers WHERE user_id = auth.uid()
    )
    OR order_id IN (
      SELECT order_id FROM orders WHERE buyer_id = auth.uid() OR seller_id = auth.uid()
    )
  );

CREATE POLICY "System can insert shipments"
  ON shipments FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Drivers can update their shipments"
  ON shipments FOR UPDATE
  USING (
    driver_id IN (
      SELECT driver_id FROM drivers WHERE user_id = auth.uid()
    )
  );

COMMENT ON TABLE shipments IS 'Shipments for order delivery tracking';
COMMENT ON COLUMN shipments.driver_id IS 'References drivers.driver_id (INTEGER)';
COMMENT ON COLUMN shipments.order_id IS 'References orders.order_id (INTEGER)';
