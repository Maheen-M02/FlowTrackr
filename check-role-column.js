require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkRoleColumn() {
  console.log('Checking app_users table structure...\n');

  // Get table structure
  const { data: columns, error: colError } = await supabase
    .from('app_users')
    .select('*')
    .limit(1);

  if (colError) {
    console.error('Error fetching columns:', colError);
    return;
  }

  console.log('Sample row:', columns[0]);

  // Check if role column uses enum or varchar
  const { data, error } = await supabase.rpc('execute_sql', {
    query: `
      SELECT 
        column_name, 
        data_type, 
        udt_name,
        column_default
      FROM information_schema.columns 
      WHERE table_name = 'app_users' 
      AND column_name = 'role'
    `
  });

  if (error) {
    console.error('Error checking role column:', error);
    return;
  }

  console.log('\nRole column structure:', data);

  // Check if user_role enum exists
  const { data: enumData, error: enumError } = await supabase.rpc('execute_sql', {
    query: `
      SELECT 
        t.typname as enum_name,
        e.enumlabel as enum_value
      FROM pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid  
      WHERE t.typname = 'user_role'
      ORDER BY e.enumsortorder
    `
  });

  if (enumError) {
    console.error('Error checking enum:', enumError);
  } else {
    console.log('\nuser_role enum values:', enumData);
  }

  // Get all existing roles
  const { data: roles, error: rolesError } = await supabase
    .from('app_users')
    .select('role');

  if (!rolesError) {
    const uniqueRoles = [...new Set(roles.map(r => r.role))];
    console.log('\nExisting roles in database:', uniqueRoles);
  }
}

checkRoleColumn().catch(console.error);
