import React, { useState, useEffect } from 'react';
import Navigation from './Navigation';
import { supabase, PortfolioItem } from '../lib/supabase';
import { ExternalLink, Calendar, User } from 'lucide-react';

const FeaturesPage: React.FC = () => {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    fetchFeatureItems();
  }, []);

  const fetchFeatureItems = async () => {
    try {
      setLoading(true);
      
      if (!supabase) {
        console.log('📄 Supabase not configured, using demo data');
        // Use demo data when Supabase is not available
        const demoItems: PortfolioItem[] = [
          {
            id: 'demo-1',
            category: 'features',
            title: 'The Future of Middle Eastern Music',
            description: 'An in-depth look at emerging artists reshaping the regional sound',
            collaboration: 'Vogue Arabia',
            date: '2024-02-20',
            media_url: 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800',
            link_url: 'https://voguearabia.com',
            user_id: 'demo',
            created_at: '2024-02-20T00:00:00Z'
          },
          {
            id: 'demo-2',
            category: 'features',
            title: 'Dubai\'s Creative Renaissance',
            description: 'Documenting the city\'s transformation into a cultural hub',
            collaboration: 'Harper\'s Bazaar Arabia',
            date: '2024-01-10',
            media_url: 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?auto=compress&cs=tinysrgb&w=800',
            link_url: 'https://harpersbazaararabia.com',
            user_id: 'demo',
            created_at: '2024-01-10T00:00:00Z'
          },
          {
            id: 'demo-3',
            category: 'features',
            title: 'Voices of a New Generation',
            description: 'Profiling young artists breaking traditional boundaries',
            collaboration: 'Esquire Middle East',
            date: '2023-12-15',
            media_url: 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg?auto=compress&cs=tinysrgb&w=800',
            link_url: 'https://esquireme.com',
            user_id: 'demo',
            created_at: '2023-12-15T00:00:00Z'
          }
        ];
        setItems(demoItems);
        setTags(['all', 'editorial', 'interview', 'review', 'profile', 'news']);
        return;
      }

      console.log('🔍 Querying Supabase for feature items...');
      const { data, error } = await supabase
        .from('portfolio')
        .select('*')
        .eq('category', 'features')
        .order('date', { ascending: false });
      
      console.log('📊 Supabase features query result:', { data, error });
      
      if (error) throw error;

      setItems(data || []);
      console.log('✅ Feature items loaded:', data?.length || 0);
      
      // Extract unique tags from descriptions or create default tags
      const uniqueTags = ['all', 'editorial', 'interview', 'review', 'profile', 'news'];
      setTags(uniqueTags);
    } catch (error) {
      console.error('Error fetching feature items:', error);
      // Fallback to demo data on error
      const demoItems: PortfolioItem[] = [
        {
          id: 'demo-1',
          category: 'features',
          title: 'The Future of Middle Eastern Music',
          description: 'An in-depth look at emerging artists reshaping the regional sound',
          collaboration: 'Vogue Arabia',
          date: '2024-02-20',
          media_url: 'https://images.pexels.com/photos/1190297/pexels-photo-1190297.jpeg?auto=compress&cs=tinysrgb&w=800',
          link_url: 'https://voguearabia.com',
          user_id: 'demo',
          created_at: '2024-02-20T00:00:00Z'
        }
      ];
      setItems(demoItems);
      setTags(['all', 'editorial', 'interview', 'review', 'profile', 'news']);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = selectedTag === 'all' 
    ? items 
    : items.filter(item => 
        item.description?.toLowerCase().includes(selectedTag.toLowerCase()) ||
        item.collaboration?.toLowerCase().includes(selectedTag.toLowerCase())
      );

  const formatDate = (dateString: string) => {
    return new Date(dateString).getFullYear();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <Navigation />

      {/* Content */}
      <div className="pt-24 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Page Title */}
          <div className="mb-12">
            <h1 className="text-4xl md:text-6xl font-light tracking-wide mb-4">Features</h1>
          </div>

          {/* Tags */}
          <div className="mb-12">
            <div className="flex flex-wrap gap-4">
              {tags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`px-4 py-2 text-sm font-light tracking-wide transition-opacity duration-300 ${
                    selectedTag === tag 
                      ? 'text-white opacity-100' 
                      : 'text-gray-400 hover:text-white hover:opacity-70'
                  }`}
                >
                  {tag.charAt(0).toUpperCase() + tag.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          {filteredItems.length === 0 ? (
            <div className="text-center text-gray-400 py-20">
              <p>No feature items found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
              {filteredItems.map((item) => (
                <div key={item.id} className="group cursor-pointer">
                  {/* Image */}
                  <div className="aspect-square mb-4 overflow-hidden">
                    {item.media_url ? (
                      <img
                        src={item.media_url}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                        <span className="text-gray-600 text-sm">No Image</span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="space-y-2">
                    <h3 className="text-lg font-light tracking-wide group-hover:opacity-70 transition-opacity duration-300">
                      {item.title}
                    </h3>
                    
                    {item.collaboration && (
                      <div className="flex items-center text-sm text-gray-400">
                        <User className="w-4 h-4 mr-2" />
                        <span>{item.collaboration}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-400">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span>{formatDate(item.date)}</span>
                      </div>
                      
                      {item.link_url && (
                        <a
                          href={item.link_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center hover:text-white transition-colors duration-300"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>

                    {item.description && (
                      <p className="text-sm text-gray-400 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeaturesPage;