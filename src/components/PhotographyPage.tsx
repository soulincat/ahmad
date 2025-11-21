import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navigation from './Navigation';
import { supabase, PortfolioItem } from '../lib/supabase';

const PhotographyPage: React.FC = () => {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const observerRef = useRef<IntersectionObserver>();
  const lastItemRef = useRef<HTMLDivElement>();

  const ITEMS_PER_PAGE = 12;

  // Demo photography data - replace with actual Supabase data
  const demoPhotos = [
    'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1212984/pexels-photo-1212984.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1559486/pexels-photo-1559486.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1758144/pexels-photo-1758144.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1804577/pexels-photo-1804577.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1851164/pexels-photo-1851164.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1884581/pexels-photo-1884581.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1906157/pexels-photo-1906157.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1933873/pexels-photo-1933873.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/1987301/pexels-photo-1987301.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2007647/pexels-photo-2007647.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2033997/pexels-photo-2033997.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2050994/pexels-photo-2050994.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2067569/pexels-photo-2067569.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2078265/pexels-photo-2078265.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2102587/pexels-photo-2102587.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2113566/pexels-photo-2113566.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2132227/pexels-photo-2132227.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2147029/pexels-photo-2147029.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2167395/pexels-photo-2167395.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2182863/pexels-photo-2182863.jpeg?auto=compress&cs=tinysrgb&w=800',
    'https://images.pexels.com/photos/2194261/pexels-photo-2194261.jpeg?auto=compress&cs=tinysrgb&w=800'
  ];

  const fetchPhotographyItems = async (pageNum: number) => {
    try {
      if (pageNum === 0) setLoading(true);
      else setLoadingMore(true);

      if (!supabase) {
        console.log('📸 Supabase not configured, using demo photos');
        // Use demo photos when Supabase is not available
        const startIndex = pageNum * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const demoItems = demoPhotos.slice(startIndex, endIndex).map((url, index) => ({
          id: `demo-${startIndex + index}`,
          category: 'photography',
          title: `Photo ${startIndex + index + 1}`,
          description: null,
          collaboration: null,
          date: new Date().toISOString().split('T')[0],
          media_url: url,
          link_url: null,
          user_id: 'demo',
          created_at: new Date().toISOString()
        }));

        if (pageNum === 0) {
          setItems(demoItems);
        } else {
          setItems(prev => [...prev, ...demoItems]);
        }

        setHasMore(endIndex < demoPhotos.length);
        return;
      }

      // Try to fetch from Supabase
      console.log('🔍 Querying Supabase for photography items...');
      const { data, error } = await supabase
        .from('portfolio')
        .select('*')
        .eq('category', 'photography')
        .order('date', { ascending: false })
        .range(pageNum * ITEMS_PER_PAGE, (pageNum + 1) * ITEMS_PER_PAGE - 1);
      
      console.log('📊 Supabase photography query result:', { data, error, page: pageNum });

      if (error) throw error;

      // If no data from Supabase, use demo photos
      if (!data || data.length === 0) {
        const startIndex = pageNum * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        const demoItems = demoPhotos.slice(startIndex, endIndex).map((url, index) => ({
          id: `demo-${startIndex + index}`,
          category: 'photography',
          title: `Photo ${startIndex + index + 1}`,
          description: null,
          collaboration: null,
          date: new Date().toISOString().split('T')[0],
          media_url: url,
          link_url: null,
          user_id: 'demo',
          created_at: new Date().toISOString()
        }));

        if (pageNum === 0) {
          setItems(demoItems);
        } else {
          setItems(prev => [...prev, ...demoItems]);
        }

        setHasMore(endIndex < demoPhotos.length);
      } else {
        if (pageNum === 0) {
          setItems(data);
        } else {
          setItems(prev => [...prev, ...data]);
        }
        setHasMore(data.length === ITEMS_PER_PAGE);
      }
    } catch (error) {
      console.error('Error fetching photography items:', error);
      // Fallback to demo photos on error
      const startIndex = pageNum * ITEMS_PER_PAGE;
      const endIndex = startIndex + ITEMS_PER_PAGE;
      const demoItems = demoPhotos.slice(startIndex, endIndex).map((url, index) => ({
        id: `demo-${startIndex + index}`,
        category: 'photography',
        title: `Photo ${startIndex + index + 1}`,
        description: null,
        collaboration: null,
        date: new Date().toISOString().split('T')[0],
        media_url: url,
        link_url: null,
        user_id: 'demo',
        created_at: new Date().toISOString()
      }));

      if (pageNum === 0) {
        setItems(demoItems);
      } else {
        setItems(prev => [...prev, ...demoItems]);
      }
      setHasMore(endIndex < demoPhotos.length);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const lastItemElementRef = useCallback((node: HTMLDivElement) => {
    if (loadingMore) return;
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prevPage => prevPage + 1);
      }
    });
    if (node) observerRef.current.observe(node);
  }, [loadingMore, hasMore]);

  useEffect(() => {
    fetchPhotographyItems(0);
  }, []);

  useEffect(() => {
    if (page > 0) {
      fetchPhotographyItems(page);
    }
  }, [page]);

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
      <div className="pt-24 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Page Title */}
          <div className="mb-16 text-center">
            <h1 className="text-2xl md:text-3xl font-light tracking-[0.3em] uppercase">
              Photography by Ahmad
            </h1>
          </div>

          {/* Photo Grid */}
          <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-2 space-y-2">
            {items.map((item, index) => (
              <div
                key={item.id}
                ref={index === items.length - 1 ? lastItemElementRef : null}
                className="break-inside-avoid group cursor-pointer"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={item.media_url || 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=800'}
                    alt={item.title}
                    className="w-full h-auto object-cover transition-all duration-300 group-hover:brightness-50"
                    loading="lazy"
                  />
                  
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    {item.title && (
                      <div className="text-white text-center p-4">
                        <h3 className="text-sm font-light tracking-wide">
                          {item.title}
                        </h3>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Loading indicator */}
          {loadingMore && (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {/* End message */}
          {!hasMore && items.length > 0 && (
            <div className="text-center py-12">
              <p className="text-gray-400 text-sm">You've reached the end</p>
            </div>
          )}

          {/* Empty state */}
          {items.length === 0 && !loading && (
            <div className="text-center text-gray-400 py-20">
              <p>No photography items found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PhotographyPage;