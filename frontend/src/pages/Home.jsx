import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Mic, Tag, Clock, TrendingUp, Search as SearchIcon, ChevronRight } from 'lucide-react';
import api from '../utils/api';
import StoryCard from '../components/StoryCard';
import { formatNumber } from '../utils/helpers';

export default function Home() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentStories, setRecentStories] = useState([]);
  const [popularStories, setPopularStories] = useState([]);
  const [tagCategories, setTagCategories] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, storiesRes, categoriesRes] = await Promise.all([
        api.get('/search/stats'),
        api.get('/stories', { params: { limit: 6 } }),
        api.get('/tags/categories'),
      ]);

      setStats(statsRes.data);
      setRecentStories(storiesRes.data.data);
      setPopularStories(storiesRes.data.data);
      setTagCategories(categoriesRes.data);
    } catch (err) {
      console.error('加载数据失败:', err);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchKeyword.trim()) {
      navigate(`/search?keyword=${encodeURIComponent(searchKeyword.trim())}`);
    }
  };

  return (
    <div>
      <section className="relative bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNkNGFmMzciIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyem0wLTEwdjJIMjR2LTJoMTJ6TTEwIDI0aDJ2MTJIMTB2LTEyem0zOCAwaDJ2MTJoLTJ2LTEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="max-w-4xl mx-auto text-center relative">
          <h1 className="text-4xl md:text-5xl font-bold text-stone-800 mb-6 font-serif text-shadow">
            倾听先民的声音
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 to-orange-600">
              传承不朽的故事
            </span>
          </h1>
          <p className="text-lg text-stone-600 mb-10 max-w-2xl mx-auto">
            汇集各地民间故事与口述历史，通过数字化技术保护和传承非遗文化，
            让每一段珍贵的口述记忆都能被永久珍藏
          </p>

          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="relative">
              <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-stone-400" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索故事、讲述者、标签..."
                className="w-full pl-16 pr-32 py-4 text-lg bg-white rounded-2xl shadow-lg shadow-amber-100/50 border border-amber-100 focus:outline-none focus:ring-4 focus:ring-amber-500/20 focus:border-amber-400 transition-all"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all shadow-md"
              >
                搜索
              </button>
            </div>
          </form>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            热门搜索：
            {['牛郎织女', '孟姜女', '白蛇传', '梁山伯与祝英台'].map((keyword) => (
              <button
                key={keyword}
                onClick={() => {
                  setSearchKeyword(keyword);
                  navigate(`/search?keyword=${encodeURIComponent(keyword)}`);
                }}
                className="px-3 py-1 text-sm text-stone-600 bg-white/70 hover:bg-white rounded-full border border-stone-200 hover:border-amber-300 transition-colors"
              >
                {keyword}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 px-4 -mt-8 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: BookOpen, label: '故事总数', value: stats?.storyCount, suffix: '个', color: 'from-blue-500 to-cyan-500' },
              { icon: Mic, label: '讲述者', value: stats?.narratorCount, suffix: '位', color: 'from-purple-500 to-pink-500' },
              { icon: Tag, label: '标签数量', value: stats?.tagCount, suffix: '个', color: 'from-green-500 to-emerald-500' },
              { icon: Clock, label: '总时长', value: stats ? formatNumber(Math.floor(stats.totalDuration / 60)) : '0', suffix: '小时', color: 'from-amber-500 to-orange-500' },
            ].map((stat, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-5 shadow-sm border border-stone-100 hover:shadow-md transition-shadow"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-2xl font-bold text-stone-800">
                  {stat.value || '--'}
                  <span className="text-sm font-normal text-stone-500 ml-1">{stat.suffix}</span>
                </div>
                <p className="text-sm text-stone-500 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-stone-800 font-serif">最新故事</h2>
              <p className="text-stone-500 text-sm mt-1">探索最新收录的民间故事</p>
            </div>
            <Link
              to="/search"
              className="flex items-center text-amber-600 hover:text-amber-700 font-medium text-sm"
            >
              查看更多 <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentStories.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 px-4 bg-gradient-to-b from-transparent to-stone-100/50">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-6 h-6 text-amber-500" />
              <h2 className="text-2xl font-bold text-stone-800 font-serif">热门标签</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {tagCategories.map((category) => (
              <div
                key={category.id}
                className="bg-white rounded-xl p-5 border border-stone-100"
              >
                <div className="flex items-center space-x-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: category.color + '20', color: category.color }}
                  >
                    <Tag className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-800">{category.name}</h3>
                    <p className="text-xs text-stone-400">{category.code}</p>
                  </div>
                </div>
                <Link
                  to={`/search?category=${category.code}`}
                  className="inline-block text-sm text-amber-600 hover:text-amber-700 font-medium"
                >
                  浏览 {category.name} →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 bg-gradient-to-br from-stone-800 to-stone-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4 font-serif">加入我们，共同守护文化遗产</h2>
          <p className="text-stone-400 mb-8 max-w-2xl mx-auto">
            无论您是故事讲述者、研究者还是文化爱好者，都可以参与到非遗保护的事业中来，
            让更多珍贵的民间故事被记录和传承
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-500/30"
            >
              立即注册
            </Link>
            <Link
              to="/search"
              className="px-8 py-3 bg-white/10 text-white font-medium rounded-xl hover:bg-white/20 transition-all backdrop-blur"
            >
              开始探索
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
