import React from 'react';
import '../utils/supabaseDebug';
import '../utils/seedData';
import MysticalHero from './MysticalHero';
import Navigation from './Navigation';
import GlobalMusicPlayer from './GlobalMusicPlayer';
import SoundCloudPlayer from './SoundCloudPlayer';
import MusicPage from './MusicPage';
import ProjectsPage from './ProjectsPage';
import AboutPage from './AboutPage';
import PhotographyPage from './PhotographyPage';
import FeaturesPage from './FeaturesPage';

const Router: React.FC = () => {
  const currentPath = window.location.pathname;

  const renderPage = () => {
    switch (currentPath) {
      case '/about':
        return <AboutPage />;
      case '/music':
        return <MusicPage />;
      case '/projects':
        return <ProjectsPage />;
      case '/photography':
        return <PhotographyPage />;
      case '/features':
        return <FeaturesPage />;
      default:
        return (
          <div className="min-h-screen">
            <Navigation />
            <MysticalHero />
          </div>
        );
    }
  };

  return (
    <>
      {renderPage()}
      <GlobalMusicPlayer />
      <SoundCloudPlayer />
    </>
  );
};

export default Router;