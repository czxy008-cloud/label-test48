import { useEffect, useRef } from 'react';
import { cn, formatDuration } from '../utils/helpers';

export default function TranscriptView({ transcripts, currentTime, onSegmentClick }) {
  const containerRef = useRef(null);
  const activeRef = useRef(null);

  useEffect(() => {
    if (activeRef.current && containerRef.current) {
      const container = containerRef.current;
      const active = activeRef.current;
      const containerRect = container.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();

      if (activeRect.top < containerRect.top || activeRect.bottom > containerRect.bottom) {
        active.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [currentTime]);

  const getActiveSegment = () => {
    if (!transcripts || transcripts.length === 0) return -1;
    for (let i = transcripts.length - 1; i >= 0; i--) {
      if (currentTime >= transcripts[i].startTime) {
        return i;
      }
    }
    return -1;
  };

  const activeIndex = getActiveSegment();

  if (!transcripts || transcripts.length === 0) {
    return (
      <div className="text-center py-12 text-stone-400">
        暂无逐字稿
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="h-full overflow-y-auto scrollbar-thin space-y-1 pr-2"
    >
      {transcripts.map((segment, index) => (
        <div
          key={segment.id || index}
          ref={index === activeIndex ? activeRef : null}
          onClick={() => onSegmentClick?.(segment.startTime)}
          className={cn(
            'p-3 rounded-lg cursor-pointer transition-all',
            index === activeIndex
              ? 'bg-amber-50 border-l-4 border-amber-500'
              : 'hover:bg-stone-50 border-l-4 border-transparent'
          )}
        >
          <div className="flex items-start justify-between mb-1">
            <span className={cn(
              'text-xs font-mono px-2 py-0.5 rounded',
              index === activeIndex
                ? 'bg-amber-500 text-white'
                : 'bg-stone-200 text-stone-600'
            )}>
              {formatDuration(segment.startTime)}
            </span>
            {segment.speakerLabel && (
              <span className="text-xs text-stone-400">{segment.speakerLabel}</span>
            )}
          </div>
          <p className={cn(
            'text-sm leading-relaxed font-serif',
            index === activeIndex ? 'text-stone-800 font-medium' : 'text-stone-600'
          )}>
            {segment.text}
          </p>
        </div>
      ))}
    </div>
  );
}
