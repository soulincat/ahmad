import { supabase } from '../lib/supabase';

export const samplePortfolioData = [
  // Music items
  {
    category: 'music',
    title: 'Ambient Dreams',
    description: 'A journey through ethereal soundscapes blending traditional Middle Eastern instruments with modern electronic elements.',
    collaboration: 'Solo Project',
    date: '2024-01-15',
    media_url: 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: 'https://soundcloud.com/ahmadelhabbal'
  },
  {
    category: 'music',
    title: 'Desert Winds',
    description: 'Traditional meets contemporary in this fusion of Arabic melodies and urban beats.',
    collaboration: 'With Local Artists',
    date: '2023-12-10',
    media_url: 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: 'https://open.spotify.com/artist/ahmadelhabbal'
  },
  {
    category: 'music',
    title: 'Urban Rhythms',
    description: 'City life captured in musical form - the pulse of Dubai\'s creative energy.',
    collaboration: 'Band Collaboration',
    date: '2023-11-05',
    media_url: 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: 'https://ahmadelhabbal.bandcamp.com'
  },

  // Photography items
  {
    category: 'photography',
    title: 'Dubai Skyline Series',
    description: 'Capturing the ever-evolving architectural landscape of Dubai.',
    collaboration: 'Personal Project',
    date: '2024-02-20',
    media_url: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: null
  },
  {
    category: 'photography',
    title: 'Cultural Portraits',
    description: 'Intimate portraits celebrating the diversity of Middle Eastern culture.',
    collaboration: 'Community Project',
    date: '2024-01-30',
    media_url: 'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: null
  },
  {
    category: 'photography',
    title: 'Street Life',
    description: 'Candid moments from the bustling streets of Dubai and Beirut.',
    collaboration: 'Documentary Series',
    date: '2023-12-15',
    media_url: 'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: null
  },

  // Features items
  {
    category: 'features',
    title: 'The Future of Middle Eastern Music',
    description: 'An in-depth exploration of emerging artists reshaping the regional sound landscape.',
    collaboration: 'Vogue Arabia',
    date: '2024-02-20',
    media_url: 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: 'https://voguearabia.com'
  },
  {
    category: 'features',
    title: 'Dubai\'s Creative Renaissance',
    description: 'Documenting the city\'s transformation into a global cultural hub.',
    collaboration: 'Harper\'s Bazaar Arabia',
    date: '2024-01-10',
    media_url: 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: 'https://harpersbazaararabia.com'
  },
  {
    category: 'features',
    title: 'Voices of a New Generation',
    description: 'Profiling young artists breaking traditional boundaries in contemporary art.',
    collaboration: 'Esquire Middle East',
    date: '2023-12-15',
    media_url: 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: 'https://esquireme.com'
  },

  // Projects items
  {
    category: 'projects',
    title: 'Cultural Documentation Project',
    description: 'A comprehensive visual study of traditional crafts and their modern interpretations in the UAE.',
    collaboration: 'UAE Ministry of Culture',
    date: '2024-03-01',
    media_url: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: 'https://culture.gov.ae'
  },
  {
    category: 'projects',
    title: 'Digital Art Installation',
    description: 'Interactive multimedia experience exploring themes of identity and belonging.',
    collaboration: 'Dubai Design District',
    date: '2024-01-20',
    media_url: 'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: 'https://dubaidesigndistrict.com'
  },
  {
    category: 'projects',
    title: 'Music Video Series',
    description: 'Creative direction and visual storytelling for emerging Middle Eastern artists.',
    collaboration: 'Independent Artists',
    date: '2023-11-30',
    media_url: 'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg?auto=compress&cs=tinysrgb&w=800',
    link_url: 'https://youtube.com/@ahmadelhabbal'
  }
];

export const seedPortfolioData = async () => {
  if (!supabase) {
    console.error('❌ Supabase client not available');
    return false;
  }

  try {
    console.log('🌱 Starting to seed portfolio data...');
    
    // First, check if data already exists
    const { data: existingData, error: checkError } = await supabase
      .from('portfolio')
      .select('id')
      .limit(1);

    if (checkError) {
      console.error('❌ Error checking existing data:', checkError);
      return false;
    }

    if (existingData && existingData.length > 0) {
      console.log('ℹ️ Data already exists in portfolio table. Skipping seed.');
      return true;
    }

    // Insert sample data
    const { data, error } = await supabase
      .from('portfolio')
      .insert(samplePortfolioData)
      .select();

    if (error) {
      console.error('❌ Error seeding data:', error);
      return false;
    }

    console.log('✅ Successfully seeded portfolio data!');
    console.log('📊 Inserted', data?.length || 0, 'items');
    
    // Verify the data was inserted
    const { data: verifyData, error: verifyError } = await supabase
      .from('portfolio')
      .select('category')
      .order('created_at', { ascending: false });

    if (verifyError) {
      console.error('❌ Error verifying seeded data:', verifyError);
    } else {
      const categoryCounts = verifyData?.reduce((acc: any, item: any) => {
        acc[item.category] = (acc[item.category] || 0) + 1;
        return acc;
      }, {});
      
      console.log('📈 Data verification - Items per category:', categoryCounts);
    }

    return true;
  } catch (error) {
    console.error('❌ Unexpected error during seeding:', error);
    return false;
  }
};

// Auto-run seeding when imported
seedPortfolioData();