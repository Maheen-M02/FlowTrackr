-- ============================================
-- COPY THIS ENTIRE FILE AND PASTE IN SUPABASE
-- ============================================
-- This fixes the execute_sql function bug
-- that's causing "invalid input syntax" errors
-- ============================================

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
  
  FOR i IN 0..(param_count - 1) LOOP
    param_value := params->>i;
    final_query := replace(final_query, '$' || (i + 1)::text, '''' || param_value || '''');
  END LOOP;
  
  EXECUTE 'SELECT jsonb_agg(row_to_json(t)) FROM (' || final_query || ') t' INTO result;
  
  IF result IS NULL THEN
    result := '[]'::jsonb;
  END IF;
  
  RETURN result;
EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'SQL execution error: %', SQLERRM;
END;
$$;

GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION execute_sql(text, jsonb) TO anon;
