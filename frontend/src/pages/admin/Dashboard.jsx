import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Mic, Tag, Users, TrendingUp, Plus, Eye, Clock, ChevronRight } from 'lucide-react';
import api from '../../utils/api';
import AdminLayout from './AdminLayout';
import { formatNumber, formatDate, formatDuration } from '../../utils/helpers';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentStories, setRecentStories] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, storiesRes] = await Promise.all([
        api.get('/search/stats'),
        api.get('/stories/all', { params: { limit: 5 } }),
      ]);
      setStats(statsRes.data);
      setRecentStories(storiesRes.data.data || []);
    } catch (err) {
      console.error('加载数据失败:', err);
    }
  };

  const statCards = [
    { label: '故事总数', value: stats?.storyCount, icon: BookOpen, color: 'from-blue-500 to-cyan-500' },
    { label: '讲述者', value: stats?.narratorCount, icon: Mic, color: 'from-purple-500 to-pink-500' },
    { label: '标签数量', value: stats?.tagCount, icon: Tag, color: 'from-green-500 to-emerald-500' },
    { label: '总播放量', value: formatNumber(stats?.totalDuration ? Math.floor(stats.totalDuration / 60) : 0), suffix: '小时', icon: Clock, color: 'from-amber-500 to-orange-500' },
  ];

  return (
    <AdminLayout title="仪表盘" description="概览平台数据和最新动态">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((card, index) => (
          <div key={index} className="bg-white rounded-xl p-5 shadow-sm border border-stone-100">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-stone-800">
              {card.value || '--'}
              {card.suffix && <span className="text-sm font-normal text-stone-500 ml-1">{card.suffix}</span>}
            </div>
            <p className="text-sm text-stone-500 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-stone-100">
          <div className="p-5 border-b border-stone-100 flex items-center justify-between">
            <h3 className="font-bold text-stone-800">最新故事</h3>
            <Link to="/admin/stories" className="text-sm text-amber-600 hover:text-amber-700 flex items-center">
              查看全部 <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="p-2">
            {recentStories.map((story) => (
              <div key={story.id} className="p-3 hover:bg-stone-50 rounded-lg flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-medium text-stone-800 text-sm">{story.title}</p>
                    <p className="text-xs text-stone-400">{formatDate(story.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-1 text-xs text-stone-400">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{formatNumber(story.viewCount || 0)}</span>
                </div>
              </div>
            ))}
            {recentStories.length === 0 && (
              <div className="p-8 text-center text-stone-400 text-sm">
                暂无故事
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-stone-100">
          <div className="p-5 border-b border-stone-100 flex items-center justify-between">
            <h3 className="font-bold text-stone-800">快捷操作</h3>
          </div>
          <div className="p-5 grid grid-cols-2 gap-3">
            <Link
              to="/admin/stories/new"
              className="flex flex-col items-center justify-center p-4 bg-amber-50 hover:bg-amber-100 rounded-xl transition-colors"
            >
              <Plus className="w-8 h-8 text-amber-600 mb-2" />
              <span className="text-sm font-medium text-amber-700">发布新故事</span>
            </Link>
            <Link
              to="/admin/narrators"
              className="flex flex-col items-center justify-center p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors"
            >
              <Mic className="w-8 h-8 text-purple-600 mb-2" />
              <span className="text-sm font-medium text-purple-700">添加讲述者</span>
            </Link>
            <Link
              to="/admin/tags"
              className="flex flex-col items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors"
            >
              <Tag className="w-8 h-8 text-green-600 mb-2" />
              <span className="text-sm font-medium text-green-700">标签管理</span>
            </Link>
            <Link
              to="/admin/users"
              className="flex flex-col items-center justify-center p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
            >
              <Users className="w-8 h-8 text-blue-600 mb-2" />
              <span className="text-sm font-medium text-blue-700">用户管理</span>
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
