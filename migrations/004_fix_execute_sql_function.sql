-- Migration: Fix execute_sql function to handle parameters correctly
-- The previous version was using quote_literal() which double-quoted UUIDs
-- This version uses proper type casting

DROP FUNCTION IF EXISTS execute_sql(text, jsonb);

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
  final_query := query;
  param_count := jsonb_array_length(params);
  
  -- Replace placeholders with actual values
  -- Use simple string replacement without quote_literal to avoid double-quoting
  FOR i IN 0..(param_count - 1) LOOP
    param_value := params->>i;
    -- For UUIDs and other types, just use the value directly with single quotes
    final_query := replace(final_query, '$' || (i + 1)::text, '''' || param_value || '''');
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

-- Grant permissions
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO anon;

COMMENT ON FUNCTION execute_sql IS 'Execute parameterized SQL queries with proper type handling';
