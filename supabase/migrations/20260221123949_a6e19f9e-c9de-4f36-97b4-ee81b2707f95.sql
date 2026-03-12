
-- Drop and recreate the view with SECURITY INVOKER
DROP VIEW IF EXISTS public.get_list_of_tables_and_columns;

CREATE VIEW public.get_list_of_tables_and_columns
WITH (security_invoker = true)
AS
SELECT
  c.table_schema::name AS table_schema,
  c.table_name::name AS table_name,
  string_agg(
    c.column_name || ' ' || c.data_type ||
    COALESCE(
      ' -> ' || kcu2.table_schema || '.' || kcu2.table_name || '.' || kcu2.column_name,
      ''
    ),
    ', '
  ) AS columns_with_types_and_fks
FROM information_schema.columns c
LEFT JOIN information_schema.key_column_usage kcu
  ON c.table_schema = kcu.table_schema
  AND c.table_name = kcu.table_name
  AND c.column_name = kcu.column_name
LEFT JOIN information_schema.referential_constraints rc
  ON kcu.constraint_name = rc.constraint_name
  AND kcu.constraint_schema = rc.constraint_schema
LEFT JOIN information_schema.key_column_usage kcu2
  ON rc.unique_constraint_name = kcu2.constraint_name
  AND rc.unique_constraint_schema = kcu2.constraint_schema
WHERE c.table_schema = 'public'
GROUP BY c.table_schema, c.table_name;
