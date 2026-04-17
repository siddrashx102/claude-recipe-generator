const { createClient } = require('@supabase/supabase-js');

async function testAuthFlow() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  // Try to sign in with test credentials (update these if needed)
  const testEmail = 'siddrashid0601@gmail.com';
  const testPassword = '#R8077122874r';

  console.log(`\n1. Testing sign-in with: ${testEmail}`);
  const { data, error } = await supabase.auth.signInWithPassword({
    email: testEmail,
    password: testPassword
  });

  if (error) {
    console.log('❌ Sign-in failed:', error.message);
    console.log('\nNote: If sign-in fails, you may need to:');
    console.log('1. Update test credentials in this script');
    console.log('2. Ensure the Supabase project is configured');
    return;
  }

  console.log('✅ Sign-in successful');
  const token = data.session?.access_token;
  console.log(`\n2. Obtained token: ${token.substring(0, 20)}...`);

  // Now test the API call with Bearer token
  console.log(`\n3. Calling /api/recipes with Bearer token...`);
  try {
    const apiRes = await fetch('http://localhost:3000/api/recipes?page=1&limit=5', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log(`\n4. API Response Status: ${apiRes.status}`);
    const payload = await apiRes.json();
    
    if (apiRes.status === 200) {
      console.log('✅ POST-LOGIN REQUEST SUCCESSFUL');
      console.log(`   Found ${payload.meta?.total || 0} recipes`);
      console.log(`   Response shape: { data: [...], meta: { page, limit, total, hasMore } }`);
    } else {
      console.log('❌ API returned error:');
      console.log('   Code:', payload.code);
      console.log('   Message:', payload.message);
    }
  } catch (err) {
    console.log('❌ Network error:', err.message);
  }
}

testAuthFlow().catch(console.error);
