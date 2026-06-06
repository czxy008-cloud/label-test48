import { useState } from 'react';
import { Search as SearchIcon, Filter, X, Tag } from 'lucide-react';
import { cn } from '../utils/helpers';

export default function SearchBar({ onSearch, initialKeyword = '', showFilters = false, selectedTags = [] }) {
  const [keyword, setKeyword] = useState(initialKeyword);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch?.(keyword.trim());
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  return (
    <div className="w-full">
      <div className="relative">
        <form onSubmit={handleSubmit} className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="搜索故事、讲述者、标签..."
            className={cn(
              'w-full pl-12 pr-24 py-3.5 text-base bg-white border border-stone-200 rounded-xl',
              'focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500',
              'transition-all placeholder:text-stone-400'
            )}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
            {showFilters && (
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className={cn(
                  'p-2 rounded-lg transition-colors',
                  isExpanded ? 'bg-amber-100 text-amber-600' : 'text-stone-400 hover:text-stone-600 hover:bg-stone-100'
                )}
              >
                <Filter className="w-5 h-5" />
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all"
            >
              搜索
            </button>
          </div>
        </form>
      </div>

      {showFilters && isExpanded && (
        <div className="mt-4 p-4 bg-white rounded-xl border border-stone-200">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-stone-700 text-sm">筛选条件</h4>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-stone-400 hover:text-stone-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          {selectedTags && selectedTags.length > 0 && (
            <div className="mb-3">
              <p className="text-xs text-stone-500 mb-2">已选标签</p>
              <div className="flex flex-wrap gap-2">
                {selectedTags.map((tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex items-center px-2 py-1 text-xs bg-amber-100 text-amber-700 rounded-full"
                  >
                    {tag.name}
                    <X className="w-3 h-3 ml-1 cursor-pointer hover:text-amber-900" />
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="text-xs text-stone-500 block mb-1">地域</label>
              <select className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50">
                <option value="">全部</option>
                <option value="north">华北</option>
                <option value="south">华南</option>
                <option value="east">华东</option>
                <option value="west">华西</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-stone-500 block mb-1">流派</label>
              <select className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50">
                <option value="">全部</option>
                <option>神话传说</option>
                <option>民间故事</option>
                <option>寓言童话</option>
                <option>历史传奇</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-stone-500 block mb-1">时长</label>
              <select className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50">
                <option value="">全部</option>
                <option value="short">5分钟以内</option>
                <option value="medium">5-30分钟</option>
                <option value="long">30分钟以上</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-stone-500 block mb-1">排序</label>
              <select className="w-full px-3 py-2 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50">
                <option value="latest">最新发布</option>
                <option value="popular">最受欢迎</option>
                <option value="duration">时长排序</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
