-- Fix Inventory RPC Functions to use INTEGER instead of UUID for product_id
-- The products table uses INTEGER for product_id, not UUID

-- Drop existing functions
DROP FUNCTION IF EXISTS reserve_inventory(UUID, INTEGER);
DROP FUNCTION IF EXISTS release_inventory(UUID, INTEGER);
DROP FUNCTION IF EXISTS deduct_inventory(UUID, INTEGER);

-- Function: reserve_inventory
-- Purpose: Atomically increment reserved_qty and decrement available_qty
-- Used when: An order is created
CREATE OR REPLACE FUNCTION reserve_inventory(
  p_product_id INTEGER,
  p_quantity INTEGER
) RETURNS void AS $$
BEGIN
  -- Update inventory atomically
  UPDATE inventory
  SET 
    reserved_qty = reserved_qty + p_quantity,
    available_qty = available_qty - p_quantity
  WHERE product_id = p_product_id
    AND available_qty >= p_quantity;
  
  -- Check if update was successful
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Insufficient inventory for product %', p_product_id;
  END IF;
  
  -- Log the operation
  RAISE NOTICE 'Reserved % units for product %', p_quantity, p_product_id;
END;
$$ LANGUAGE plpgsql;

-- Function: release_inventory
-- Purpose: Atomically decrement reserved_qty and increment available_qty
-- Used when: An order is rejected
CREATE OR REPLACE FUNCTION release_inventory(
  p_product_id INTEGER,
  p_quantity INTEGER
) RETURNS void AS $$
BEGIN
  -- Update inventory atomically
  UPDATE inventory
  SET 
    reserved_qty = reserved_qty - p_quantity,
    available_qty = available_qty + p_quantity
  WHERE product_id = p_product_id;
  
  -- Check if update was successful
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product % not found', p_product_id;
  END IF;
  
  -- Ensure reserved_qty doesn't go negative
  UPDATE inventory
  SET reserved_qty = GREATEST(reserved_qty, 0)
  WHERE product_id = p_product_id;
  
  -- Log the operation
  RAISE NOTICE 'Released % units for product %', p_quantity, p_product_id;
END;
$$ LANGUAGE plpgsql;

-- Function: deduct_inventory
-- Purpose: Atomically decrement both available_qty and reserved_qty
-- Used when: A shipment is completed
CREATE OR REPLACE FUNCTION deduct_inventory(
  p_product_id INTEGER,
  p_quantity INTEGER
) RETURNS void AS $$
BEGIN
  -- Update inventory atomically
  UPDATE inventory
  SET 
    reserved_qty = reserved_qty - p_quantity,
    available_qty = available_qty - p_quantity
  WHERE product_id = p_product_id;
  
  -- Check if update was successful
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product % not found', p_product_id;
  END IF;
  
  -- Ensure quantities don't go negative
  UPDATE inventory
  SET 
    reserved_qty = GREATEST(reserved_qty, 0),
    available_qty = GREATEST(available_qty, 0)
  WHERE product_id = p_product_id;
  
  -- Log the operation
  RAISE NOTICE 'Deducted % units for product %', p_quantity, p_product_id;
END;
$$ LANGUAGE plpgsql;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION reserve_inventory(INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION release_inventory(INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION deduct_inventory(INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION reserve_inventory(INTEGER, INTEGER) TO service_role;
GRANT EXECUTE ON FUNCTION release_inventory(INTEGER, INTEGER) TO service_role;
GRANT EXECUTE ON FUNCTION deduct_inventory(INTEGER, INTEGER) TO service_role;

-- Comments for documentation
COMMENT ON FUNCTION reserve_inventory IS 'Atomically reserves inventory for an order by incrementing reserved_qty and decrementing available_qty';
COMMENT ON FUNCTION release_inventory IS 'Atomically releases reserved inventory by decrementing reserved_qty and incrementing available_qty';
COMMENT ON FUNCTION deduct_inventory IS 'Atomically deducts inventory after order completion by decrementing both reserved_qty and available_qty';
