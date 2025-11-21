import { supabase } from '../lib/supabase';

export const testSupabaseConnection = async () => {
  console.log('🧪 Testing Supabase connection...');
  
  if (!supabase) {
    console.error('❌ Supabase client not initialized');
    return false;
  }

  try {
    // Test basic connection
    const { data: testData, error: testError } = await supabase
      .from('portfolio')
      .select('count', { count: 'exact' });

    if (testError) {
      console.error('❌ Connection test failed:', testError);
      return false;
    }

    console.log('✅ Connection successful');
    console.log('📊 Total records:', testData);

    // Test each category
    const categories = ['music', 'photography', 'features', 'projects'];
    
    for (const category of categories) {
      const { data, error, count } = await supabase
        .from('portfolio')
        .select('*', { count: 'exact' })
        .eq('category', category);

      if (error) {
        console.error(`❌ Error fetching ${category}:`, error);
      } else {
        console.log(`📊 ${category}: ${count} items`);
        if (data && data.length > 0) {
          console.log(`   Sample item:`, data[0]);
        }
      }
    }

    return true;
  } catch (error) {
    console.error('❌ Unexpected error:', error);
    return false;
  }
};

// Auto-run test when imported
testSupabaseConnection();