import { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, SkipBack, SkipForward } from 'lucide-react';
import { cn, formatDuration } from '../utils/helpers';

export default function WaveformPlayer({ audioUrl, waveformData, onTimeUpdate, duration }) {
  const audioRef = useRef(null);
  const containerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(duration || 0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      onTimeUpdate?.(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setTotalDuration(audio.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [onTimeUpdate]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const skip = (seconds) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + seconds));
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleWaveformClick = (e) => {
    const audio = audioRef.current;
    const container = containerRef.current;
    if (!audio || !container || !totalDuration) return;

    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    audio.currentTime = percentage * totalDuration;
  };

  const waveformHeight = 80;
  const barWidth = 2;
  const barGap = 1;

  const renderWaveform = () => {
    if (!waveformData || waveformData.length === 0) {
      return (
        <div className="h-full flex items-center justify-center text-stone-400 text-sm">
          加载波形中...
        </div>
      );
    }

    const bars = waveformData;
    const progress = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

    return (
      <div className="relative h-full flex items-center">
        <div className="absolute inset-0 flex items-end space-x-0.5">
          {bars.map((value, index) => {
            const barProgress = (index / bars.length) * 100;
            const isActive = barProgress <= progress;
            const height = Math.max(4, (value / 100) * waveformHeight);
            
            return (
              <div
                key={index}
                className={cn(
                  'flex-1 rounded-full transition-colors',
                  isActive ? 'bg-amber-500' : 'bg-stone-300'
                )}
                style={{ height: `${height}%` }}
              />
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-4">
      <audio ref={audioRef} src={audioUrl} preload="metadata" />

      <div
        ref={containerRef}
        className="relative h-20 mb-4 cursor-pointer select-none"
        style={{ height: waveformHeight }}
        onClick={handleWaveformClick}
      >
        {renderWaveform()}
        
        {totalDuration > 0 && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-amber-600 z-10"
            style={{ left: `${(currentTime / totalDuration) * 100}%` }}
          />
        )}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-stone-500 font-mono">
          {formatDuration(currentTime)}
        </span>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => skip(-10)}
            className="p-2 text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
          >
            <SkipBack className="w-5 h-5" />
          </button>
          
          <button
            onClick={togglePlay}
            className="p-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-full hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-500/30"
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
          </button>
          
          <button
            onClick={() => skip(10)}
            className="p-2 text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={toggleMute}
            className="p-2 text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-lg transition-colors"
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <span className="text-sm text-stone-500 font-mono w-12 text-right">
            {formatDuration(totalDuration)}
          </span>
        </div>
      </div>
    </div>
  );
}
