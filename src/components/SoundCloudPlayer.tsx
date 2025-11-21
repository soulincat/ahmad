import React, { useState } from 'react';
import { Music, X, Maximize2, Minimize2 } from 'lucide-react';

const SoundCloudPlayer: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  if (!isVisible) {
    return (
      <div className="fixed bottom-4 left-4 z-40">
        <button
          onClick={toggleVisibility}
          className="w-12 h-12 bg-orange-500 hover:bg-orange-600 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg hover:scale-110"
        >
          <Music className="w-6 h-6 text-white" />
        </button>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-4 left-4 z-40 transition-all duration-300 ${
      isExpanded ? 'w-80 h-64' : 'w-24 h-24'
    }`}>
      <div className="relative w-full h-full bg-black bg-opacity-80 backdrop-blur-md rounded-lg overflow-hidden shadow-xl">
        {/* Controls */}
        <div className="absolute top-2 right-2 flex space-x-1 z-50">
          <button
            onClick={toggleExpanded}
            className="w-6 h-6 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full flex items-center justify-center transition-all duration-200"
          >
            {isExpanded ? (
              <Minimize2 className="w-3 h-3 text-white" />
            ) : (
              <Maximize2 className="w-3 h-3 text-white" />
            )}
          </button>
          <button
            onClick={toggleVisibility}
            className="w-6 h-6 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full flex items-center justify-center transition-all duration-200"
          >
            <X className="w-3 h-3 text-white" />
          </button>
        </div>

        {/* Content */}
        {isExpanded ? (
          <div className="w-full h-full">
            <iframe
              width="100%"
              height="100%"
              scrolling="no"
              frameBorder="no"
              allow="autoplay"
              src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/2043199932&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true"
              className="rounded-lg"
              title="SoundCloud Player"
            />
          </div>
        ) : (
          <div 
            className="w-full h-full flex items-center justify-center cursor-pointer group"
            onClick={toggleExpanded}
          >
            <div className="text-center">
              <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mb-2 mx-auto group-hover:scale-110 transition-transform duration-200">
                <svg 
                  className="w-6 h-6 text-white" 
                  viewBox="0 0 24 24" 
                  fill="currentColor"
                >
                  <path d="M7 17.939h-1v-8.068c.308-.231.639-.429 1-.566v8.634zm3 0h1v-9.224c-.229.265-.443.548-.621.857l-.379-.184v8.551zm2 0h1v-8.848c-.508-.079-.623-.05-1-.01v8.858zm3 0h1v-9.081c-.483.089-.896.253-1 .435v8.646zm-8 0h-1v-7.833c-.508.079-.623.05-1 .01v7.823zm-2 0h-1v-7.636c-.229-.265-.443-.548-.621-.857l-.379.184v8.309zm13-0.061v1.061h-1v-1.061c.508-.079.623-.05 1-.01zm-2 .061h1v-8.634c-.308.231-.639.429-1 .566v8.068zm3 0h1v-8.309l-.379-.184c-.178.309-.392.592-.621.857v7.636zm1-10.427c-.8-.8-2.4-1.2-3.6-1.2-1.2 0-2.8.4-3.6 1.2-.8.8-1.2 2.4-1.2 3.6s.4 2.8 1.2 3.6c.8.8 2.4 1.2 3.6 1.2 1.2 0 2.8-.4 3.6-1.2.8-.8 1.2-2.4 1.2-3.6s-.4-2.8-1.2-3.6z"/>
                </svg>
              </div>
              <div className="text-white text-xs font-light opacity-80">
                SoundCloud
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SoundCloudPlayer;