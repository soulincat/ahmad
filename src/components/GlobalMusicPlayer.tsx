import React, { useState, useEffect, useRef, useCallback } from 'react';

interface Track {
  id: number;
  title: string;
  user: {
    username: string;
  };
  stream_url: string;
  artwork_url: string | null;
  duration: number;
}

interface AudioVisualizerProps {
  audioContext: AudioContext | null;
  analyser: AnalyserNode | null;
  isPlaying: boolean;
}

const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ audioContext, analyser, isPlaying }) => {
  const orbsRef = useRef<HTMLDivElement[]>([]);
  const animationRef = useRef<number>();

  const updateOrbs = useCallback(() => {
    if (!analyser || !isPlaying) {
      // Reset orbs to default state when not playing
      orbsRef.current.forEach((orb, index) => {
        if (orb) {
          const baseScale = 0.8 + Math.sin(Date.now() * 0.001 + index) * 0.2;
          orb.style.transform = `scale(${baseScale})`;
          orb.style.opacity = '0.6';
        }
      });
      if (isPlaying) {
        animationRef.current = requestAnimationFrame(updateOrbs);
      }
      return;
    }

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    // Process frequency data for different orbs
    const bassRange = dataArray.slice(0, 60);
    const midRange = dataArray.slice(60, 180);
    const trebleRange = dataArray.slice(180, 255);

    const bassAvg = bassRange.reduce((a, b) => a + b, 0) / bassRange.length;
    const midAvg = midRange.reduce((a, b) => a + b, 0) / midRange.length;
    const trebleAvg = trebleRange.reduce((a, b) => a + b, 0) / trebleRange.length;

    const frequencies = [bassAvg, midAvg, trebleAvg, bassAvg * 0.8, midAvg * 0.9];

    orbsRef.current.forEach((orb, index) => {
      if (orb) {
        const intensity = frequencies[index] / 255;
        const scale = 0.8 + intensity * 0.6;
        const opacity = 0.4 + intensity * 0.4;
        
        orb.style.transform = `scale(${scale})`;
        orb.style.opacity = opacity.toString();
      }
    });

    animationRef.current = requestAnimationFrame(updateOrbs);
  }, [analyser, isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      updateOrbs();
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, updateOrbs]);

  return (
    <div className="flex items-center space-x-1">
      {[...Array(3)].map((_, index) => (
        <div
          key={index}
          ref={(el) => {
            if (el) orbsRef.current[index] = el;
          }}
          className="w-1 h-1 rounded-full transition-all duration-75 ease-out"
          style={{
            background: `linear-gradient(145deg, 
              rgba(255, 255, 255, 0.9), 
              rgba(200, 200, 200, 0.8)
            )`,
            boxShadow: `
              1px 1px 2px rgba(0, 0, 0, 0.2),
              -0.5px -0.5px 1px rgba(255, 255, 255, 0.8)
            `,
            transform: 'scale(0.8)',
            opacity: '0.6'
          }}
        />
      ))}
    </div>
  );
};

const GlobalMusicPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  // Demo playlist - replace with actual SoundCloud API integration
  const demoPlaylist: Track[] = [
    {
      id: 1,
      title: "Ambient Dreams",
      user: { username: "Ahmad El Habbal" },
      stream_url: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav", // Demo URL
      artwork_url: null,
      duration: 180000
    },
    {
      id: 2,
      title: "Mystical Journey",
      user: { username: "Ahmad El Habbal" },
      stream_url: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav", // Demo URL
      artwork_url: null,
      duration: 240000
    }
  ];

  // Initialize audio context and analyser
  const initializeAudioContext = useCallback(() => {
    if (!audioContextRef.current && audioRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 512;
        analyserRef.current.smoothingTimeConstant = 0.8;

        if (!sourceRef.current) {
          sourceRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
          sourceRef.current.connect(analyserRef.current);
          analyserRef.current.connect(audioContextRef.current.destination);
        }
      } catch (err) {
        console.error('Error initializing audio context:', err);
        setError('Audio visualization not supported in this browser');
      }
    }
  }, []);

  // Load playlist on component mount
  useEffect(() => {
    setPlaylist(demoPlaylist);
    setCurrentTrack(demoPlaylist[0]);
  }, []);

  // Update audio element when track changes
  useEffect(() => {
    if (currentTrack && audioRef.current) {
      audioRef.current.src = currentTrack.stream_url;
      audioRef.current.load();
    }
  }, [currentTrack]);

  // Auto-play when component mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentTrack) {
        handlePlay();
      }
    }, 3000); // Start playing 3 seconds after page load

    return () => clearTimeout(timer);
  }, [currentTrack]);

  const handlePlay = async () => {
    if (!audioRef.current || !currentTrack) return;

    try {
      setIsLoading(true);
      setError(null);

      initializeAudioContext();

      if (audioContextRef.current?.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      await audioRef.current.play();
      setIsPlaying(true);
    } catch (err) {
      console.error('Error playing audio:', err);
      setError('Failed to play audio. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleToggle = () => {
    if (isPlaying) {
      handlePause();
    } else {
      handlePlay();
    }
  };

  const handleNext = () => {
    const nextIndex = (currentTrackIndex + 1) % playlist.length;
    setCurrentTrackIndex(nextIndex);
    setCurrentTrack(playlist[nextIndex]);
  };

  // Audio event handlers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      handleNext();
    };

    const handleLoadStart = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);
    const handleError = () => {
      setError('Failed to load audio track');
      setIsLoading(false);
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  if (!currentTrack) return null;

  const currentPath = window.location.pathname;
  const isHomePage = currentPath === '/';

  return (
    <>
      <audio ref={audioRef} preload="metadata" />
      
      {/* Music Player Button */}
      <div className={`fixed z-40 ${
        isHomePage 
          ? 'bottom-8 left-1/2 transform -translate-x-1/2' 
          : 'bottom-8 right-8'
      }`}>
        <button
          onClick={handleToggle}
          disabled={isLoading}
          className="group relative transition-all duration-300 hover:scale-110 disabled:opacity-50"
        >
          {/* Mushroom Image */}
          <img
            src="https://raw.githubusercontent.com/soulincat/public/main/mushroom.png"
            alt="Music Player"
            className="w-12 h-12 transition-opacity duration-300 group-hover:opacity-80"
          />
          
          {/* Loading Spinner Overlay */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          
          {/* Audio Visualizer - only show when playing and not loading */}
          {isPlaying && !isLoading && (
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
              <AudioVisualizer 
                audioContext={audioContextRef.current}
                analyser={analyserRef.current}
                isPlaying={isPlaying}
              />
            </div>
          )}
        </button>
        
        {/* Track Info Tooltip */}
        {currentTrack && (
          <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <div className="bg-black bg-opacity-80 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
              {currentTrack.title} - {currentTrack.user.username}
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="fixed bottom-20 left-1/2 transform -translate-x-1/2 z-30">
          <div className="bg-red-500/20 border border-red-500/30 rounded-lg text-red-200 text-xs px-3 py-2 text-center">
            {error}
          </div>
        </div>
      )}
    </>
  );
};

export default GlobalMusicPlayer;