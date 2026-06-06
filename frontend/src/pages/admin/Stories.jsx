import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, MoreHorizontal, Edit, Trash2, Eye, Filter } from 'lucide-react';
import api from '../../utils/api';
import AdminLayout from './AdminLayout';
import { formatDate, formatDuration } from '../../utils/helpers';

export default function AdminStories() {
  const [stories, setStories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadStories();
  }, [page, keyword, status]);

  const loadStories = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 10,
        keyword: keyword || undefined,
        status: status || undefined,
      };
      const { data } = await api.get('/stories/all', { params });
      setStories(data.data || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('加载故事失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (!confirm('确定要删除这个故事吗？')) return;
    try {
      await api.delete(`/stories/${id}`);
      loadStories();
    } catch (err) {
      console.error('删除失败:', err);
      alert('删除失败');
    }
  };

  const totalPages = Math.ceil(total / 10);

  const statusMap = {
    draft: { label: '草稿', color: 'bg-stone-100 text-stone-600' },
    published: { label: '已发布', color: 'bg-green-100 text-green-700' },
    archived: { label: '已归档', color: 'bg-red-100 text-red-700' },
  };

  return (
    <AdminLayout title="故事管理" description="管理所有故事内容">
      <div className="bg-white rounded-xl shadow-sm border border-stone-100">
        <div className="p-5 border-b border-stone-100 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索故事..."
                className="pl-9 pr-4 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 w-64"
              />
            </form>

            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="px-3 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
            >
              <option value="">全部状态</option>
              <option value="draft">草稿</option>
              <option value="published">已发布</option>
              <option value="archived">已归档</option>
            </select>
          </div>

          <Link
            to="/admin/stories/new"
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>新建故事</span>
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-stone-50">
                <th className="text-left py-3 px-5 text-xs font-medium text-stone-500 uppercase">标题</th>
                <th className="text-left py-3 px-5 text-xs font-medium text-stone-500 uppercase">讲述者</th>
                <th className="text-left py-3 px-5 text-xs font-medium text-stone-500 uppercase">时长</th>
                <th className="text-left py-3 px-5 text-xs font-medium text-stone-500 uppercase">状态</th>
                <th className="text-left py-3 px-5 text-xs font-medium text-stone-500 uppercase">创建时间</th>
                <th className="text-right py-3 px-5 text-xs font-medium text-stone-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400">
                    加载中...
                  </td>
                </tr>
              ) : stories.length > 0 ? (
                stories.map((story) => (
                  <tr key={story.id} className="hover:bg-stone-50">
                    <td className="py-4 px-5">
                      <p className="font-medium text-stone-800">{story.title}</p>
                    </td>
                    <td className="py-4 px-5 text-sm text-stone-500">
                      {story.narrator?.name || '-'}
                    </td>
                    <td className="py-4 px-5 text-sm text-stone-500">
                      {formatDuration(story.duration)}
                    </td>
                    <td className="py-4 px-5">
                      <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${statusMap[story.status]?.color || ''}`}>
                        {statusMap[story.status]?.label || story.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-sm text-stone-500">
                      {formatDate(story.createdAt)}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Link
                          to={`/story/${story.id}`}
                          className="p-1.5 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded transition-colors"
                          title="查看"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          to={`/admin/stories/${story.id}/edit`}
                          className="p-1.5 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded transition-colors"
                          title="编辑"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleDelete(story.id)}
                          className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-stone-400">
                    暂无故事
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-4 border-t border-stone-100 flex items-center justify-between">
            <p className="text-sm text-stone-500">
              共 {total} 条记录
            </p>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 text-sm border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-50"
              >
                上一页
              </button>
              <span className="text-sm text-stone-600">{page} / {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 text-sm border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-50"
              >
                下一页
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
