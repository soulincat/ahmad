import { supabase } from '../lib/supabase';

export const comprehensiveSupabaseDebug = async () => {
  console.log('🔍 === COMPREHENSIVE SUPABASE DEBUG ===');
  
  // 1. Check environment variables
  console.log('📋 Environment Variables:');
  console.log('VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL);
  console.log('VITE_SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Present' : 'Missing');
  
  if (!supabase) {
    console.error('❌ Supabase client not initialized');
    return;
  }

  try {
    // 2. Test basic connection with raw query
    console.log('\n🔌 Testing basic connection...');
    const { data: basicTest, error: basicError } = await supabase
      .from('portfolio')
      .select('*')
      .limit(5);
    
    console.log('Basic query result:', { data: basicTest, error: basicError });
    
    if (basicError) {
      console.error('❌ Basic connection failed:', basicError);
      return;
    }

    // 3. Check table structure
    console.log('\n📊 Analyzing table data...');
    if (basicTest && basicTest.length > 0) {
      console.log('✅ Found', basicTest.length, 'total records');
      console.log('📝 Sample record:', basicTest[0]);
      
      // Check unique categories
      const categories = [...new Set(basicTest.map(item => item.category))];
      console.log('🏷️ Unique categories found:', categories);
      
      // Count by category
      categories.forEach(category => {
        const count = basicTest.filter(item => item.category === category).length;
        console.log(`   - ${category}: ${count} items`);
      });
    } else {
      console.warn('⚠️ No records found in portfolio table');
    }

    // 4. Test specific category queries
    console.log('\n🎯 Testing specific category queries...');
    const testCategories = ['music', 'photography', 'features', 'projects'];
    
    for (const category of testCategories) {
      const { data, error, count } = await supabase
        .from('portfolio')
        .select('*', { count: 'exact' })
        .eq('category', category);
      
      console.log(`🔍 Category "${category}":`, {
        count,
        dataLength: data?.length || 0,
        error: error?.message || 'none',
        sampleData: data?.[0] || 'none'
      });
    }

    // 5. Test RLS policies
    console.log('\n🔒 Testing RLS policies...');
    
    // Test without any filters (should work if RLS allows)
    const { data: rlsTest, error: rlsError } = await supabase
      .from('portfolio')
      .select('id, category, title')
      .limit(1);
    
    if (rlsError) {
      console.error('❌ RLS Policy Issue:', rlsError);
      console.log('💡 Possible solutions:');
      console.log('   1. Check if RLS is enabled on portfolio table');
      console.log('   2. Ensure there\'s a policy allowing SELECT for anon role');
      console.log('   3. Or disable RLS temporarily for testing');
    } else {
      console.log('✅ RLS policies allow data access');
    }

    // 6. Test authentication status
    console.log('\n👤 Authentication status...');
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError) {
      console.log('⚠️ Auth error:', authError);
    } else if (user) {
      console.log('✅ User authenticated:', user.id);
    } else {
      console.log('ℹ️ No authenticated user (using anon access)');
    }

  } catch (error) {
    console.error('❌ Unexpected error during debug:', error);
  }
};

// Auto-run comprehensive debug
comprehensiveSupabaseDebug();