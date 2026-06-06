import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, ChevronDown, ChevronRight, Tag } from 'lucide-react';
import api from '../../utils/api';
import AdminLayout from './AdminLayout';
import { cn } from '../../utils/helpers';

export default function AdminTags() {
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showTagModal, setShowTagModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingTag, setEditingTag] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');

  const [categoryForm, setCategoryForm] = useState({
    name: '',
    code: '',
    description: '',
    color: '#3B82F6',
    sortOrder: 0,
  });

  const [tagForm, setTagForm] = useState({
    name: '',
    nameEn: '',
    description: '',
    parentId: '',
    sortOrder: 0,
  });

  useEffect(() => {
    loadCategories();
    loadTags();
  }, []);

  const loadCategories = async () => {
    try {
      const { data } = await api.get('/tags/categories');
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('加载标签分类失败:', err);
    }
  };

  const loadTags = async () => {
    try {
      const { data } = await api.get('/tags', { params: { tree: true } });
      setTags(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error('加载标签失败:', err);
    }
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const handleOpenCategoryModal = (category = null) => {
    setEditingCategory(category);
    if (category) {
      setCategoryForm({
        name: category.name || '',
        code: category.code || '',
        description: category.description || '',
        color: category.color || '#3B82F6',
        sortOrder: category.sortOrder || 0,
      });
    } else {
      setCategoryForm({
        name: '',
        code: '',
        description: '',
        color: '#3B82F6',
        sortOrder: 0,
      });
    }
    setShowCategoryModal(true);
  };

  const handleOpenTagModal = (categoryId, tag = null) => {
    setSelectedCategoryId(categoryId);
    setEditingTag(tag);
    if (tag) {
      setTagForm({
        name: tag.name || '',
        nameEn: tag.nameEn || '',
        description: tag.description || '',
        parentId: tag.parentId || '',
        sortOrder: tag.sortOrder || 0,
      });
    } else {
      setTagForm({
        name: '',
        nameEn: '',
        description: '',
        parentId: '',
        sortOrder: 0,
      });
    }
    setShowTagModal(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await api.patch(`/tags/categories/${editingCategory.id}`, categoryForm);
      } else {
        await api.post('/tags/categories', categoryForm);
      }
      setShowCategoryModal(false);
      loadCategories();
    } catch (err) {
      console.error('保存失败:', err);
      alert('保存失败: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleSaveTag = async (e) => {
    e.preventDefault();
    try {
      const data = { ...tagForm, categoryId: selectedCategoryId };
      if (editingTag) {
        await api.patch(`/tags/${editingTag.id}`, data);
      } else {
        await api.post('/tags', data);
      }
      setShowTagModal(false);
      loadTags();
    } catch (err) {
      console.error('保存失败:', err);
      alert('保存失败: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm('确定要删除这个分类吗？')) return;
    try {
      await api.delete(`/tags/categories/${id}`);
      loadCategories();
    } catch (err) {
      console.error('删除失败:', err);
      alert('删除失败');
    }
  };

  const handleDeleteTag = async (id) => {
    if (!confirm('确定要删除这个标签吗？')) return;
    try {
      await api.delete(`/tags/${id}`);
      loadTags();
    } catch (err) {
      console.error('删除失败:', err);
      alert('删除失败');
    }
  };

  const renderTagTree = (tagList, level = 0) => {
    return tagList.map((tag) => (
      <div key={tag.id}>
        <div
          className="flex items-center justify-between py-2 px-3 hover:bg-stone-50 rounded-lg group"
          style={{ paddingLeft: `${level * 20 + 12}px` }}
        >
          <div className="flex items-center space-x-2">
            {tag.children && tag.children.length > 0 ? (
              expandedCategories[tag.id] ? (
                <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
              )
            ) : (
              <div className="w-3.5" />
            )}
            <span className="text-sm text-stone-700">{tag.name}</span>
            {tag.nameEn && (
              <span className="text-xs text-stone-400">{tag.nameEn}</span>
            )}
          </div>
          <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-1">
            <button
              onClick={(e) => { e.stopPropagation(); handleOpenTagModal(selectedCategoryId || tag.categoryId, tag); }}
              className="p-1 text-stone-400 hover:text-amber-600 hover:bg-amber-50 rounded"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); handleDeleteTag(tag.id); }}
              className="p-1 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        {tag.children && tag.children.length > 0 && expandedCategories[tag.id] && (
          <div>{renderTagTree(tag.children, level + 1)}</div>
        )}
      </div>
    ));
  };

  const getCategoryTags = (categoryId) => {
    return tags.filter(t => {
      const catId = t.categoryId || t.category?.id;
      return catId === categoryId && !t.parentId;
    });
  };

  return (
    <AdminLayout title="标签管理" description="管理标签分类和标签体系">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-stone-100">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="font-bold text-stone-800">标签分类</h3>
              <button
                onClick={() => handleOpenCategoryModal()}
                className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 space-y-1">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="group"
                >
                  <div
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-stone-50 cursor-pointer"
                    onClick={() => toggleCategory(category.id)}
                  >
                    <div className="flex items-center space-x-3">
                      {expandedCategories[category.id] ? (
                        <ChevronDown className="w-4 h-4 text-stone-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-stone-400" />
                      )}
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      <span className="text-sm font-medium text-stone-700">{category.name}</span>
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleOpenCategoryModal(category); }}
                        className="p-1 text-stone-400 hover:text-stone-600"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteCategory(category.id); }}
                        className="p-1 text-stone-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-stone-100">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between">
              <h3 className="font-bold text-stone-800">标签列表</h3>
              <button
                onClick={() => {
                  if (categories.length > 0) {
                    handleOpenTagModal(categories[0].id);
                  }
                }}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>添加标签</span>
              </button>
            </div>
            <div className="p-2 max-h-[600px] overflow-y-auto">
              {categories.map((category) => {
                const categoryTags = getCategoryTags(category.id);
                return (
                  <div key={category.id} className="mb-4 last:mb-0">
                    <div className="flex items-center space-x-2 px-3 py-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                      <span className="text-sm font-bold text-stone-700">{category.name}</span>
                      <span className="text-xs text-stone-400">({category.code})</span>
                    </div>
                    <div className="ml-4 border-l-2 border-stone-100 pl-2">
                      {categoryTags.length > 0 ? (
                        renderTagTree(categoryTags)
                      ) : (
                        <p className="px-3 py-2 text-xs text-stone-400">暂无标签</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-stone-100">
              <h3 className="text-lg font-bold text-stone-800">
                {editingCategory ? '编辑分类' : '添加分类'}
              </h3>
            </div>
            <form onSubmit={handleSaveCategory} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">分类名称</label>
                <input
                  type="text"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">分类编码</label>
                <input
                  type="text"
                  value={categoryForm.code}
                  onChange={(e) => setCategoryForm({ ...categoryForm, code: e.target.value })}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">颜色</label>
                  <input
                    type="color"
                    value={categoryForm.color}
                    onChange={(e) => setCategoryForm({ ...categoryForm, color: e.target.value })}
                    className="w-full h-10 bg-stone-50 border border-stone-200 rounded-lg cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">排序</label>
                  <input
                    type="number"
                    value={categoryForm.sortOrder}
                    onChange={(e) => setCategoryForm({ ...categoryForm, sortOrder: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">描述</label>
                <textarea
                  value={categoryForm.description}
                  onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none"
                />
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-5 py-2.5 text-sm text-stone-600 bg-stone-100 rounded-lg hover:bg-stone-200"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium rounded-lg hover:from-amber-600 hover:to-orange-600"
                >
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTagModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-stone-100">
              <h3 className="text-lg font-bold text-stone-800">
                {editingTag ? '编辑标签' : '添加标签'}
              </h3>
            </div>
            <form onSubmit={handleSaveTag} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">标签名称</label>
                <input
                  type="text"
                  value={tagForm.name}
                  onChange={(e) => setTagForm({ ...tagForm, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">英文名</label>
                <input
                  type="text"
                  value={tagForm.nameEn}
                  onChange={(e) => setTagForm({ ...tagForm, nameEn: e.target.value })}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">父级标签</label>
                <select
                  value={tagForm.parentId}
                  onChange={(e) => setTagForm({ ...tagForm, parentId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                >
                  <option value="">无（作为顶级标签）</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">排序</label>
                <input
                  type="number"
                  value={tagForm.sortOrder}
                  onChange={(e) => setTagForm({ ...tagForm, sortOrder: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">描述</label>
                <textarea
                  value={tagForm.description}
                  onChange={(e) => setTagForm({ ...tagForm, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none"
                />
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowTagModal(false)}
                  className="px-5 py-2.5 text-sm text-stone-600 bg-stone-100 rounded-lg hover:bg-stone-200"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium rounded-lg hover:from-amber-600 hover:to-orange-600"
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
