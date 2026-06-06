import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, Filter, Grid, List, Tag, X, ChevronDown } from 'lucide-react';
import api from '../utils/api';
import StoryCard from '../components/StoryCard';
import { cn } from '../utils/helpers';

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [stories, setStories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [tagCategories, setTagCategories] = useState([]);
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [expandedCategories, setExpandedCategories] = useState({});
  const [showSidebar, setShowSidebar] = useState(true);

  useEffect(() => {
    loadTagCategories();
  }, []);

  useEffect(() => {
    setKeyword(searchParams.get('keyword') || '');
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    searchStories();
  }, [keyword, selectedTagIds, page]);

  const loadTagCategories = async () => {
    try {
      const { data } = await api.get('/tags', { params: { tree: true } });
      setTagCategories(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error('加载标签失败:', err);
    }
  };

  const searchStories = async () => {
    setLoading(true);
    try {
      const params = {
        keyword: keyword || undefined,
        page,
        limit: 12,
        tagIds: selectedTagIds.length > 0 ? selectedTagIds.join(',') : undefined,
      };
      const { data } = await api.get('/search/advanced', { params });
      setStories(data.data || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('搜索失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    if (keyword) {
      setSearchParams({ keyword });
    } else {
      setSearchParams({});
    }
  };

  const toggleTag = (tagId) => {
    setPage(1);
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const clearFilters = () => {
    setSelectedTagIds([]);
    setKeyword('');
    setSearchParams({});
    setPage(1);
  };

  const totalPages = Math.ceil(total / 12);

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-gradient-to-b from-amber-50 to-transparent py-8 px-4 border-b border-stone-100">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-stone-800 mb-4 font-serif">故事搜索</h1>
          <form onSubmit={handleSearch}>
            <div className="relative max-w-2xl">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="输入关键词搜索故事..."
                className="w-full pl-12 pr-4 py-3 bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
              />
            </div>
          </form>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className={cn(
                'flex items-center space-x-2 px-3 py-2 text-sm rounded-lg border transition-colors',
                showSidebar ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-white border-stone-200 text-stone-600'
              )}
            >
              <Filter className="w-4 h-4" />
              <span>筛选</span>
            </button>
            
            {selectedTagIds.length > 0 && (
              <button
                onClick={clearFilters}
                className="text-sm text-stone-500 hover:text-stone-700 flex items-center space-x-1"
              >
                <X className="w-4 h-4" />
                <span>清除筛选</span>
              </button>
            )}

            <span className="text-sm text-stone-500">
              共 <span className="font-medium text-stone-700">{total}</span> 个结果
            </span>
          </div>

          <div className="flex items-center space-x-1 p-1 bg-white rounded-lg border border-stone-200">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-1.5 rounded transition-colors',
                viewMode === 'grid' ? 'bg-amber-100 text-amber-700' : 'text-stone-400 hover:text-stone-600'
              )}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-1.5 rounded transition-colors',
                viewMode === 'list' ? 'bg-amber-100 text-amber-700' : 'text-stone-400 hover:text-stone-600'
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex gap-6">
          {showSidebar && (
            <aside className="w-64 flex-shrink-0 hidden md:block">
              <div className="bg-white rounded-xl border border-stone-200 p-4 sticky top-24">
                <h3 className="font-bold text-stone-800 mb-4 flex items-center space-x-2">
                  <Tag className="w-4 h-4 text-amber-500" />
                  <span>标签分类</span>
                </h3>

                <div className="space-y-2">
                  {tagCategories.map((category) => (
                    <div key={category.id} className="border-b border-stone-100 pb-3 last:border-0">
                      <button
                        onClick={() => toggleCategory(category.id)}
                        className="w-full flex items-center justify-between py-2 text-sm font-medium text-stone-700 hover:text-stone-900"
                      >
                        <span style={{ color: category.color }}>{category.name}</span>
                        <ChevronDown className={cn('w-4 h-4 transition-transform', expandedCategories[category.id] && 'rotate-180')} />
                      </button>
                      
                      {expandedCategories[category.id] && category.tags && (
                        <div className="mt-2 space-y-1">
                          {category.tags.map((tag) => (
                            <label
                              key={tag.id}
                              className="flex items-center space-x-2 py-1 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={selectedTagIds.includes(tag.id)}
                                onChange={() => toggleTag(tag.id)}
                                className="rounded border-stone-300 text-amber-500 focus:ring-amber-500"
                              />
                              <span className="text-sm text-stone-600">{tag.name}</span>
                              {tag.children && tag.children.length > 0 && (
                                <span className="text-xs text-stone-400">
                                  ({tag.children.length})
                                </span>
                              )}
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {selectedTagIds.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-stone-100">
                    <p className="text-xs text-stone-500 mb-2">已选标签</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedTagIds.slice(0, 5).map((tagId) => {
                        const tag = tagCategories
                          .flatMap((c) => c.tags || [])
                          .find((t) => t.id === tagId);
                        return tag ? (
                          <span
                            key={tagId}
                            className="inline-flex items-center px-2 py-0.5 text-xs bg-amber-100 text-amber-700 rounded-full"
                          >
                            {tag.name}
                            <X
                              className="w-3 h-3 ml-1 cursor-pointer hover:text-amber-900"
                              onClick={() => toggleTag(tagId)}
                            />
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          )}

          <main className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl border border-stone-200 animate-pulse">
                    <div className="h-32 bg-stone-100 rounded-t-xl" />
                    <div className="p-4 space-y-3">
                      <div className="h-4 bg-stone-100 rounded w-3/4" />
                      <div className="h-3 bg-stone-100 rounded w-full" />
                      <div className="h-3 bg-stone-100 rounded w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : stories.length > 0 ? (
              <>
                <div className={cn(
                  'gap-5',
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                    : 'space-y-3'
                )}>
                  {stories.map((story) => (
                    viewMode === 'grid' ? (
                      <StoryCard key={story.id} story={story} />
                    ) : (
                      <div
                        key={story.id}
                        className="bg-white rounded-xl p-4 border border-stone-200 hover:shadow-md transition-shadow"
                      >
                        <h3 className="font-bold text-stone-800 mb-2 font-serif">
                          {story.title}
                        </h3>
                        {story.summary && (
                          <p className="text-sm text-stone-500 line-clamp-2 mb-3">
                            {story.summary}
                          </p>
                        )}
                        {story.tags && story.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {story.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag.id}
                                className="px-2 py-0.5 text-xs bg-stone-100 text-stone-600 rounded-full"
                              >
                                {tag.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center mt-8 space-x-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-4 py-2 text-sm border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      上一页
                    </button>
                    <span className="px-4 py-2 text-sm text-stone-600">
                      {page} / {totalPages}
                    </span>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-4 py-2 text-sm border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      下一页
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <SearchIcon className="w-8 h-8 text-stone-300" />
                </div>
                <h3 className="text-lg font-medium text-stone-700 mb-2">未找到相关故事</h3>
                <p className="text-stone-500 text-sm">试试其他关键词或清除筛选条件</p>
                <button
                  onClick={clearFilters}
                  className="mt-4 px-6 py-2 text-sm text-amber-600 hover:text-amber-700 font-medium"
                >
                  清除筛选
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
