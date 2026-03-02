require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createAdminUser() {
  console.log('🔧 Creating Admin User...\n');

  const adminEmail = 'admin@test.com';
  const adminPassword = 'Test123!@#';
  const adminName = 'System Administrator';

  try {
    // Step 1: Check if admin user already exists
    const { data: existingUser } = await supabase
      .from('app_users')
      .select('user_id, name, role')
      .eq('role', 'ADMIN')
      .single();

    if (existingUser) {
      console.log('✅ Admin user already exists:');
      console.log('   User ID:', existingUser.user_id);
      console.log('   Name:', existingUser.name);
      console.log('   Role:', existingUser.role);
      console.log('\nYou can login with:');
      console.log('   Email:', adminEmail);
      console.log('   Password:', adminPassword);
      return;
    }

    // Step 2: Create auth user
    console.log('Creating Supabase Auth user...');
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true
    });

    if (authError) {
      if (authError.message.includes('already registered')) {
        console.log('⚠️  Auth user already exists, checking profile...');
        
        // Get existing auth user
        const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
        if (listError) throw listError;
        
        const existingAuthUser = users.find(u => u.email === adminEmail);
        if (!existingAuthUser) {
          throw new Error('Could not find existing auth user');
        }

        // Check if profile exists
        const { data: profile } = await supabase
          .from('app_users')
          .select('*')
          .eq('user_id', existingAuthUser.id)
          .single();

        if (profile) {
          // Update role to ADMIN
          const { error: updateError } = await supabase
            .from('app_users')
            .update({ role: 'ADMIN' })
            .eq('user_id', existingAuthUser.id);

          if (updateError) throw updateError;

          console.log('✅ Updated existing user to ADMIN role');
          console.log('   User ID:', existingAuthUser.id);
          console.log('   Email:', adminEmail);
          return;
        }

        // Create profile for existing auth user
        const { error: profileError } = await supabase
          .from('app_users')
          .insert({
            user_id: existingAuthUser.id,
            name: adminName,
            role: 'ADMIN',
            is_active: true
          });

        if (profileError) throw profileError;

        console.log('✅ Admin user created successfully!');
        console.log('   User ID:', existingAuthUser.id);
        console.log('   Email:', adminEmail);
        console.log('   Name:', adminName);
        console.log('   Role: ADMIN');
        return;
      }
      throw authError;
    }

    const userId = authData.user.id;
    console.log('✅ Auth user created:', userId);

    // Step 3: Create app_users profile
    console.log('Creating admin profile...');
    const { error: profileError } = await supabase
      .from('app_users')
      .insert({
        user_id: userId,
        name: adminName,
        role: 'ADMIN',
        is_active: true
      });

    if (profileError) {
      console.error('❌ Failed to create profile:', profileError);
      // Cleanup: delete auth user
      await supabase.auth.admin.deleteUser(userId);
      throw profileError;
    }

    console.log('✅ Admin profile created');

    // Step 4: Log the creation in audit_logs
    console.log('Creating audit log entry...');
    const { error: auditError } = await supabase
      .from('audit_logs')
      .insert({
        admin_id: userId,
        action: 'ADMIN_USER_CREATED',
        entity_type: 'USER',
        entity_id: userId,
        new_value: {
          email: adminEmail,
          name: adminName,
          role: 'ADMIN'
        },
        metadata: {
          created_by: 'system',
          creation_method: 'script'
        }
      });

    if (auditError) {
      console.warn('⚠️  Could not create audit log:', auditError.message);
    } else {
      console.log('✅ Audit log created');
    }

    console.log('\n✅ Admin user created successfully!\n');
    console.log('Login credentials:');
    console.log('   Email:', adminEmail);
    console.log('   Password:', adminPassword);
    console.log('   Role: ADMIN\n');
    console.log('Next steps:');
    console.log('1. Restart backend server');
    console.log('2. Login at http://localhost:5173');
    console.log('3. You will be redirected to /admin dashboard\n');

  } catch (error) {
    console.error('\n❌ Failed to create admin user:', error);
    process.exit(1);
  }
}

createAdminUser();
