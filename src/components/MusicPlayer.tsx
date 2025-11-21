import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';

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
    <div className="flex items-center space-x-3">
      {[...Array(5)].map((_, index) => (
        <div
          key={index}
          ref={(el) => {
            if (el) orbsRef.current[index] = el;
          }}
          className="w-3 h-3 rounded-full transition-all duration-75 ease-out"
          style={{
            background: `linear-gradient(145deg, 
              rgba(255, 255, 255, 0.9), 
              rgba(200, 200, 200, 0.8)
            )`,
            boxShadow: `
              2px 2px 4px rgba(0, 0, 0, 0.2),
              -1px -1px 2px rgba(255, 255, 255, 0.8),
              inset 1px 1px 2px rgba(0, 0, 0, 0.1)
            `,
            transform: 'scale(0.8)',
            opacity: '0.6'
          }}
        />
      ))}
    </div>
  );
};

const MusicPlayer: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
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
      user: { username: "Artist One" },
      stream_url: "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav", // Demo URL
      artwork_url: null,
      duration: 180000
    },
    {
      id: 2,
      title: "Mystical Journey",
      user: { username: "Artist Two" },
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
    }, 2000); // Start playing 2 seconds after page load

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

  const handleNext = () => {
    const nextIndex = (currentTrackIndex + 1) % playlist.length;
    setCurrentTrackIndex(nextIndex);
    setCurrentTrack(playlist[nextIndex]);
  };

  const handlePrevious = () => {
    const prevIndex = currentTrackIndex === 0 ? playlist.length - 1 : currentTrackIndex - 1;
    setCurrentTrackIndex(prevIndex);
    setCurrentTrack(playlist[prevIndex]);
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
    }
  };

  const handleProgressChange = (newProgress: number) => {
    if (audioRef.current && duration) {
      const newTime = (newProgress / 100) * duration;
      audioRef.current.currentTime = newTime;
      setProgress(newProgress);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Audio event handlers
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      const current = audio.currentTime;
      const total = audio.duration;
      setCurrentTime(current);
      setDuration(total);
      if (total) {
        setProgress((current / total) * 100);
      }
    };

    const handleEnded = () => {
      handleNext();
    };

    const handleLoadStart = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);
    const handleError = () => {
      setError('Failed to load audio track');
      setIsLoading(false);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  if (!currentTrack) return null;

  return (
    <>
      <audio ref={audioRef} preload="metadata" />
      
      <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
        <div 
          className="max-w-4xl mx-auto rounded-2xl backdrop-blur-md"
          style={{
            background: 'rgba(240, 240, 240, 0.15)',
            boxShadow: `
              0 8px 32px rgba(0, 0, 0, 0.1),
              inset 0 1px 0 rgba(255, 255, 255, 0.2),
              0 -1px 0 rgba(0, 0, 0, 0.1)
            `,
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          {error && (
            <div className="mb-2 p-2 bg-red-500/20 border border-red-500/30 rounded-lg text-red-200 text-sm text-center">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between p-4">
            {/* Track Info */}
            <div className="flex-1 min-w-0 mr-4">
              <h3 className="text-white font-medium truncate text-sm">
                {currentTrack.title}
              </h3>
              <p className="text-gray-300 text-xs truncate">
                {currentTrack.user.username}
              </p>
            </div>

            {/* Audio Visualizer */}
            <div className="hidden sm:block mr-6">
              <AudioVisualizer 
                audioContext={audioContextRef.current}
                analyser={analyserRef.current}
                isPlaying={isPlaying}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center space-x-3">
              <button
                onClick={handlePrevious}
                className="p-2 rounded-full transition-all duration-200 hover:scale-110"
                style={{
                  background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.1), rgba(200, 200, 200, 0.05))',
                  boxShadow: '2px 2px 6px rgba(0, 0, 0, 0.2), -2px -2px 6px rgba(255, 255, 255, 0.1)'
                }}
              >
                <SkipBack className="w-4 h-4 text-white" />
              </button>

              <button
                onClick={isPlaying ? handlePause : handlePlay}
                disabled={isLoading}
                className="p-3 rounded-full transition-all duration-200 hover:scale-110 disabled:opacity-50"
                style={{
                  background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.15), rgba(200, 200, 200, 0.08))',
                  boxShadow: '3px 3px 8px rgba(0, 0, 0, 0.3), -3px -3px 8px rgba(255, 255, 255, 0.1)'
                }}
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-5 h-5 text-white" />
                ) : (
                  <Play className="w-5 h-5 text-white ml-0.5" />
                )}
              </button>

              <button
                onClick={handleNext}
                className="p-2 rounded-full transition-all duration-200 hover:scale-110"
                style={{
                  background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.1), rgba(200, 200, 200, 0.05))',
                  boxShadow: '2px 2px 6px rgba(0, 0, 0, 0.2), -2px -2px 6px rgba(255, 255, 255, 0.1)'
                }}
              >
                <SkipForward className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* Volume Control */}
            <div className="hidden md:flex items-center space-x-2 ml-4">
              <button
                onClick={toggleMute}
                className="p-2 rounded-full transition-all duration-200 hover:scale-110"
                style={{
                  background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.1), rgba(200, 200, 200, 0.05))',
                  boxShadow: '2px 2px 6px rgba(0, 0, 0, 0.2), -2px -2px 6px rgba(255, 255, 255, 0.1)'
                }}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 text-white" />
                ) : (
                  <Volume2 className="w-4 h-4 text-white" />
                )}
              </button>
              
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={isMuted ? 0 : volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0.6) ${(isMuted ? 0 : volume) * 100}%, rgba(255, 255, 255, 0.2) ${(isMuted ? 0 : volume) * 100}%, rgba(255, 255, 255, 0.2) 100%)`
                }}
              />
            </div>
          </div>

          {/* Progress Bar */}
          <div className="px-4 pb-4">
            <div className="flex items-center space-x-2 text-xs text-gray-300">
              <span>{formatTime(currentTime)}</span>
              <div className="flex-1 relative">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={progress}
                  onChange={(e) => handleProgressChange(parseFloat(e.target.value))}
                  className="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                  style={{
                    background: `linear-gradient(to right, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0.6) ${progress}%, rgba(255, 255, 255, 0.2) ${progress}%, rgba(255, 255, 255, 0.2) 100%)`
                  }}
                />
              </div>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.9), rgba(200, 200, 200, 0.8));
          box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3), -1px -1px 2px rgba(255, 255, 255, 0.8);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }
        
        .slider::-moz-range-thumb {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: linear-gradient(145deg, rgba(255, 255, 255, 0.9), rgba(200, 200, 200, 0.8));
          box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3), -1px -1px 2px rgba(255, 255, 255, 0.8);
          cursor: pointer;
          border: none;
          transition: all 0.2s ease;
        }
        
        .slider::-moz-range-thumb:hover {
          transform: scale(1.2);
        }
      `}</style>
    </>
  );
};

export default MusicPlayer;