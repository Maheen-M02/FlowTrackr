# Database Migrations

This directory contains SQL migration files for the MSME Smart Logistics Platform backend.

## RPC Functions

### 001_inventory_rpc_functions.sql

This migration creates three PostgreSQL RPC functions for atomic inventory management:

#### reserve_inventory(p_product_id UUID, p_quantity INTEGER)

**Purpose**: Atomically reserves inventory for an order

**Behavior**:
- Increments `reserved_qty` by the specified quantity
- Decrements `available_qty` by the specified quantity
- Uses row-level locking (`FOR UPDATE`) to prevent race conditions
- Throws an exception if insufficient inventory is available

**Usage**: Called when an order is created (status: PENDING)

**Example**:
```sql
SELECT reserve_inventory('550e8400-e29b-41d4-a716-446655440000', 10);
```

#### release_inventory(p_product_id UUID, p_quantity INTEGER)

**Purpose**: Atomically releases reserved inventory

**Behavior**:
- Decrements `reserved_qty` by the specified quantity
- Increments `available_qty` by the specified quantity
- Uses row-level locking to prevent race conditions
- Ensures `reserved_qty` doesn't go negative

**Usage**: Called when an order is rejected

**Example**:
```sql
SELECT release_inventory('550e8400-e29b-41d4-a716-446655440000', 10);
```

#### deduct_inventory(p_product_id UUID, p_quantity INTEGER)

**Purpose**: Atomically deducts inventory after order completion

**Behavior**:
- Decrements both `reserved_qty` and `available_qty` by the specified quantity
- Uses row-level locking to prevent race conditions
- Ensures quantities don't go negative

**Usage**: Called when a shipment is completed

**Example**:
```sql
SELECT deduct_inventory('550e8400-e29b-41d4-a716-446655440000', 10);
```

## Applying Migrations

To apply these migrations to your Supabase database:

1. Open the Supabase Dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `001_inventory_rpc_functions.sql`
4. Click "Run" to execute the migration

Alternatively, use the Supabase CLI:

```bash
supabase db push
```

## Requirements Validated

- **Requirement 11.8**: Use RPC functions for atomic inventory updates
- **Requirement 17.5**: Atomic inventory operations
- **Requirement 17.2**: Reserve inventory atomically
- **Requirement 17.3**: Release inventory atomically
- **Requirement 17.4**: Deduct inventory atomically

## Inventory Invariant

These RPC functions maintain the critical inventory invariant:

```
total_qty = available_qty + reserved_qty (constant across operations)
```

This ensures that:
- Creating an order: `available_qty` decreases, `reserved_qty` increases, total remains constant
- Rejecting an order: `available_qty` increases, `reserved_qty` decreases, total remains constant
- Completing an order: Both decrease by the same amount, total decreases by that amount
