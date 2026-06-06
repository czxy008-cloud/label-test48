import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Mic } from 'lucide-react';
import api from '../../utils/api';
import AdminLayout from './AdminLayout';
import { formatDate } from '../../utils/helpers';

export default function AdminNarrators() {
  const [narrators, setNarrators] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingNarrator, setEditingNarrator] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    gender: '',
    birthYear: '',
    birthPlace: '',
    ethnicity: '',
    occupation: '',
    dialect: '',
    biography: '',
  });

  useEffect(() => {
    loadNarrators();
  }, [page, keyword]);

  const loadNarrators = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/narrators', {
        params: { page, limit: 10, keyword: keyword || undefined },
      });
      setNarrators(data.data || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('加载讲述者失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (narrator = null) => {
    setEditingNarrator(narrator);
    if (narrator) {
      setFormData({
        name: narrator.name || '',
        gender: narrator.gender || '',
        birthYear: narrator.birthYear || '',
        birthPlace: narrator.birthPlace || '',
        ethnicity: narrator.ethnicity || '',
        occupation: narrator.occupation || '',
        dialect: narrator.dialect || '',
        biography: narrator.biography || '',
      });
    } else {
      setFormData({
        name: '',
        gender: '',
        birthYear: '',
        birthPlace: '',
        ethnicity: '',
        occupation: '',
        dialect: '',
        biography: '',
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingNarrator(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingNarrator) {
        await api.patch(`/narrators/${editingNarrator.id}`, formData);
      } else {
        await api.post('/narrators', formData);
      }
      handleCloseModal();
      loadNarrators();
    } catch (err) {
      console.error('保存失败:', err);
      alert('保存失败');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('确定要删除这个讲述者吗？')) return;
    try {
      await api.delete(`/narrators/${id}`);
      loadNarrators();
    } catch (err) {
      console.error('删除失败:', err);
      alert('删除失败');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const totalPages = Math.ceil(total / 10);

  return (
    <AdminLayout title="讲述者管理" description="管理讲述者档案信息">
      <div className="bg-white rounded-xl shadow-sm border border-stone-100">
        <div className="p-5 border-b border-stone-100 flex items-center justify-between">
          <form
            onSubmit={(e) => { e.preventDefault(); setPage(1); }}
            className="relative"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索讲述者..."
              className="pl-9 pr-4 py-2 text-sm bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 w-64"
            />
          </form>

          <button
            onClick={() => handleOpenModal()}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>添加讲述者</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-stone-50">
                <th className="text-left py-3 px-5 text-xs font-medium text-stone-500 uppercase">姓名</th>
                <th className="text-left py-3 px-5 text-xs font-medium text-stone-500 uppercase">性别</th>
                <th className="text-left py-3 px-5 text-xs font-medium text-stone-500 uppercase">出生年份</th>
                <th className="text-left py-3 px-5 text-xs font-medium text-stone-500 uppercase">籍贯</th>
                <th className="text-left py-3 px-5 text-xs font-medium text-stone-500 uppercase">方言</th>
                <th className="text-left py-3 px-5 text-xs font-medium text-stone-500 uppercase">创建时间</th>
                <th className="text-right py-3 px-5 text-xs font-medium text-stone-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-400">
                    加载中...
                  </td>
                </tr>
              ) : narrators.length > 0 ? (
                narrators.map((narrator) => (
                  <tr key={narrator.id} className="hover:bg-stone-50">
                    <td className="py-4 px-5">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                          <Mic className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-medium text-stone-800">{narrator.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-sm text-stone-500">
                      {narrator.gender || '-'}
                    </td>
                    <td className="py-4 px-5 text-sm text-stone-500">
                      {narrator.birthYear || '-'}
                    </td>
                    <td className="py-4 px-5 text-sm text-stone-500">
                      {narrator.birthPlace || '-'}
                    </td>
                    <td className="py-4 px-5 text-sm text-stone-500">
                      {narrator.dialect || '-'}
                    </td>
                    <td className="py-4 px-5 text-sm text-stone-500">
                      {formatDate(narrator.createdAt)}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleOpenModal(narrator)}
                          className="p-1.5 text-stone-400 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
                          title="编辑"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(narrator.id)}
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
                  <td colSpan={7} className="py-12 text-center text-stone-400">
                    暂无讲述者
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-4 border-t border-stone-100 flex items-center justify-between">
            <p className="text-sm text-stone-500">共 {total} 条记录</p>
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

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-stone-100">
              <h3 className="text-lg font-bold text-stone-800">
                {editingNarrator ? '编辑讲述者' : '添加讲述者'}
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  姓名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">性别</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  >
                    <option value="">请选择</option>
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">出生年份</label>
                  <input
                    type="number"
                    name="birthYear"
                    value={formData.birthYear}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">籍贯</label>
                  <input
                    type="text"
                    name="birthPlace"
                    value={formData.birthPlace}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">民族</label>
                  <input
                    type="text"
                    name="ethnicity"
                    value={formData.ethnicity}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">职业</label>
                  <input
                    type="text"
                    name="occupation"
                    value={formData.occupation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">方言</label>
                  <input
                    type="text"
                    name="dialect"
                    value={formData.dialect}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">简介</label>
                <textarea
                  name="biography"
                  value={formData.biography}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 resize-none"
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-2.5 text-sm text-stone-600 bg-stone-100 rounded-lg hover:bg-stone-200 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all"
                >
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
