import { Link } from 'react-router-dom';
import { Clock, Eye, MapPin, User } from 'lucide-react';
import { formatDuration, formatDate, formatNumber } from '../utils/helpers';

export default function StoryCard({ story }) {
  return (
    <Link
      to={`/story/${story.id}`}
      className="group block bg-white rounded-xl shadow-sm hover:shadow-md border border-stone-200 overflow-hidden transition-all"
    >
      <div className="relative h-32 bg-gradient-to-br from-amber-100 to-orange-100">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 bg-white/60 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full" />
          </div>
        </div>
        
        {story.tags && story.tags.length > 0 && (
          <div className="absolute top-2 right-2 flex flex-wrap justify-end gap-1 max-w-[70%]">
            {story.tags.slice(0, 2).map((tag) => (
              <span
                key={tag.id}
                className="px-2 py-0.5 text-xs bg-white/80 text-stone-600 rounded-full backdrop-blur"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-stone-800 mb-2 line-clamp-2 font-serif group-hover:text-amber-600 transition-colors">
          {story.title}
        </h3>

        {story.summary && (
          <p className="text-sm text-stone-500 line-clamp-2 mb-3">
            {story.summary}
          </p>
        )}

        <div className="flex items-center justify-between text-xs text-stone-400">
          <div className="flex items-center space-x-3">
            {story.duration && (
              <div className="flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatDuration(story.duration)}</span>
              </div>
            )}
            {story.viewCount && (
              <div className="flex items-center space-x-1">
                <Eye className="w-3.5 h-3.5" />
                <span>{formatNumber(story.viewCount)}</span>
              </div>
            )}
          </div>
          
          {story.narrator && (
            <div className="flex items-center space-x-1">
              <User className="w-3.5 h-3.5" />
              <span className="truncate max-w-20">{story.narrator.name}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
