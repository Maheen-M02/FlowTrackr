# Add Description Column to Products Table

## Overview

The products table currently lacks a `description` column. This guide shows how to add it.

## Current Schema

```sql
products (
  product_id INTEGER PRIMARY KEY,
  seller_id INTEGER,
  name TEXT,
  price NUMERIC,
  created_at TIMESTAMP
)
```

## Target Schema

```sql
products (
  product_id INTEGER PRIMARY KEY,
  seller_id INTEGER,
  name TEXT,
  description TEXT,  -- NEW COLUMN
  price NUMERIC,
  created_at TIMESTAMP
)
```

## Option 1: Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **Table Editor**
3. Select the **products** table
4. Click **Add Column** or **Edit Table**
5. Add new column:
   - Name: `description`
   - Type: `text`
   - Nullable: `true` (allow NULL)
   - Default: `NULL`
6. Click **Save**

## Option 2: SQL Editor

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Create a new query
4. Copy and paste this SQL:

```sql
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS description TEXT;
```

5. Click **Run** or press `Ctrl+Enter`

## Option 3: Use Provided SQL File

Run the SQL file we created:

```bash
# The SQL is in: add-description-column.sql
# Copy its contents and run in Supabase SQL Editor
```

## Verification

After adding the column, verify it exists:

```sql
-- Check column exists
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'products'
ORDER BY ordinal_position;

-- Test with sample data
SELECT product_id, name, description, price
FROM products
LIMIT 3;
```

## Update Application Code

Once the column is added, update the validation schema to make description required:

### File: `src/validators/api.schemas.ts`

Change from:
```typescript
description: z
  .string()
  .min(10, 'Description must be at least 10 characters')
  .max(1000, 'Description must not exceed 1000 characters')
  .optional(), // Currently optional
```

To:
```typescript
description: z
  .string()
  .min(10, 'Description must be at least 10 characters')
  .max(1000, 'Description must not exceed 1000 characters'), // Now required
```

### File: `src/modules/products/products.repository.ts`

Update the `createForUser` method to include description:

Change from:
```typescript
const insertData: any = {
  name: productData.name,
  price: productData.price,
  seller_id: sellerId,
};
```

To:
```typescript
const insertData: any = {
  name: productData.name,
  description: productData.description,
  price: productData.price,
  seller_id: sellerId,
};
```

## Testing

After adding the column and updating the code:

```bash
# Restart the server
npm run dev

# Run tests
node test-enhancements-simple.js
```

Expected result: All 10 tests should pass with description field working.

## Rollback (if needed)

If you need to remove the column:

```sql
ALTER TABLE products DROP COLUMN IF EXISTS description;
```

## Notes

- The column is nullable, so existing products won't break
- New products can include descriptions
- The API will accept and return descriptions once the column exists
- No data migration needed for existing products

---

**Status**: ⏳ Pending manual execution
**Priority**: Medium (feature enhancement)
**Breaking Change**: No (backward compatible)
