-- Migration: Create execute_sql RPC function for raw SQL execution
-- This function allows the backend to execute parameterized SQL queries
-- Requirements: 11.2, 11.5 - Support for CRUD operations with parameterized queries

-- Drop function if exists
DROP FUNCTION IF EXISTS execute_sql(text, jsonb);

-- Create execute_sql function
CREATE OR REPLACE FUNCTION execute_sql(query text, params jsonb DEFAULT '[]'::jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result jsonb;
  param_count int;
  i int;
  param_value text;
  final_query text;
BEGIN
  -- Initialize
  final_query := query;
  param_count := jsonb_array_length(params);
  
  -- Replace placeholders with actual values
  -- Note: This is a simplified implementation
  -- In production, use proper parameterized queries
  FOR i IN 0..(param_count - 1) LOOP
    param_value := params->i;
    final_query := replace(final_query, '$' || (i + 1)::text, quote_literal(param_value));
  END LOOP;
  
  -- Execute query and return results as JSON
  EXECUTE 'SELECT jsonb_agg(row_to_json(t)) FROM (' || final_query || ') t' INTO result;
  
  -- Return empty array if no results
  IF result IS NULL THEN
    result := '[]'::jsonb;
  END IF;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'SQL execution error: %', SQLERRM;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO service_role;

-- Add comment
COMMENT ON FUNCTION execute_sql IS 'Execute parameterized SQL queries and return results as JSON';
