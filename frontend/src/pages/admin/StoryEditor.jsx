import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Upload, FileText, Tag, Mic, Image } from 'lucide-react';
import api from '../../utils/api';
import AdminLayout from './AdminLayout';

export default function StoryEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    title: '',
    originalTitle: '',
    summary: '',
    narratorId: '',
    collectionDate: '',
    collectionPlace: '',
    language: '中文',
    status: 'draft',
    isPublic: true,
  });
  const [narrators, setNarrators] = useState([]);
  const [tagCategories, setTagCategories] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [audioFiles, setAudioFiles] = useState([]);
  const [transcripts, setTranscripts] = useState([]);
  const [transcriptText, setTranscriptText] = useState('');
  const [transcriptFormat, setTranscriptFormat] = useState('text');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    loadNarrators();
    loadTagCategories();

    if (isEdit) {
      loadStory();
    }
  }, [id]);

  const loadNarrators = async () => {
    try {
      const { data } = await api.get('/narrators', { params: { limit: 100 } });
      setNarrators(data.data || []);
    } catch (err) {
      console.error('加载讲述者失败:', err);
    }
  };

  const loadTagCategories = async () => {
    try {
      const { data } = await api.get('/tags/categories/with-tags');
      setTagCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('加载标签失败:', err);
    }
  };

  const loadStory = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/stories/${id}/admin`);
      setFormData({
        title: data.title || '',
        originalTitle: data.originalTitle || '',
        summary: data.summary || '',
        narratorId: data.narratorId || data.narrator?.id || '',
        collectionDate: data.collectionDate || '',
        collectionPlace: data.collectionPlace || '',
        language: data.language || '中文',
        status: data.status || 'draft',
        isPublic: data.isPublic !== false,
      });

      if (data.tags) {
        setSelectedTags(data.tags.map((t) => t.id));
      }

      if (data.audioFiles) {
        setAudioFiles(data.audioFiles);
      }

      const transcriptRes = await api.get(`/stories/${id}/transcripts`);
      setTranscripts(transcriptRes.data || []);
    } catch (err) {
      console.error('加载故事失败:', err);
      alert('加载故事失败: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let storyId;

      if (isEdit) {
        await api.patch(`/stories/${id}`, formData);
        storyId = id;
      } else {
        const { data } = await api.post('/stories', formData);
        storyId = data.id;
      }

      if (selectedTags.length > 0) {
        await api.post(`/stories/${storyId}/tags`, { tagIds: selectedTags });
      }

      navigate('/admin/stories');
    } catch (err) {
      console.error('保存失败:', err);
      alert('保存失败: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleAudioUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await api.post(`/audio/upload/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAudioFiles((prev) => [...prev, data]);
    } catch (err) {
      console.error('上传失败:', err);
      alert('上传失败');
    }
  };

  const handleTagToggle = (tagId) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const handleImportTranscript = async () => {
    if (!id || !transcriptText || !audioFiles[0]) {
      alert('请先保存故事并上传音频');
      return;
    }

    try {
      const { data } = await api.post(`/alignment/import/${id}/${audioFiles[0].id}`, {
        content: transcriptText,
        format: transcriptFormat,
      });
      setTranscripts(data);
      alert('导入成功');
    } catch (err) {
      console.error('导入失败:', err);
      alert('导入失败: ' + (err.response?.data?.message || err.message));
    }
  };

  const tabs = [
    { key: 'basic', label: '基本信息', icon: FileText },
    { key: 'audio', label: '音频管理', icon: Upload },
    { key: 'transcript', label: '逐字稿', icon: FileText },
    { key: 'tags', label: '标签', icon: Tag },
  ];

  if (loading && isEdit) {
    return (
      <AdminLayout title="加载中...">
        <div className="text-center py-12">加载中...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={isEdit ? '编辑故事' : '新建故事'} description={isEdit ? '修改故事信息' : '创建新的故事记录'}>
      <div className="mb-4">
        <Link
          to="/admin/stories"
          className="inline-flex items-center text-sm text-stone-500 hover:text-stone-700"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          返回列表
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-stone-100">
        <div className="flex border-b border-stone-100 px-4">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'text-amber-600 border-amber-500'
                  : 'text-stone-500 border-transparent hover:text-stone-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {activeTab === 'basic' && (
            <div className="space-y-5 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  标题 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  原名/方言名
                </label>
                <input
                  type="text"
                  name="originalTitle"
                  value={formData.originalTitle}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  内容简介
                </label>
                <textarea
                  name="summary"
                  value={formData.summary}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    讲述者
                  </label>
                  <select
                    name="narratorId"
                    value={formData.narratorId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  >
                    <option value="">请选择</option>
                    {narrators.map((n) => (
                      <option key={n.id} value={n.id}>{n.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    采录日期
                  </label>
                  <input
                    type="date"
                    name="collectionDate"
                    value={formData.collectionDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    采录地点
                  </label>
                  <input
                    type="text"
                    name="collectionPlace"
                    value={formData.collectionPlace}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    语言
                  </label>
                  <input
                    type="text"
                    name="language"
                    value={formData.language}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    状态
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                  >
                    <option value="draft">草稿</option>
                    <option value="published">已发布</option>
                    <option value="archived">已归档</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="isPublic"
                      checked={formData.isPublic}
                      onChange={handleInputChange}
                      className="rounded border-stone-300 text-amber-500 focus:ring-amber-500"
                    />
                    <span className="text-sm text-stone-700">公开可见</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'audio' && (
            <div className="space-y-4">
              {!isEdit && (
                <div className="p-4 bg-amber-50 rounded-lg text-amber-700 text-sm">
                  请先保存故事后再上传音频文件
                </div>
              )}

              {isEdit && (
                <>
                  <div className="border-2 border-dashed border-stone-200 rounded-xl p-8 text-center">
                    <Upload className="w-10 h-10 text-stone-300 mx-auto mb-3" />
                    <p className="text-stone-500 mb-4">拖拽音频文件到此处，或点击选择文件</p>
                    <label className="inline-flex items-center space-x-2 px-4 py-2 bg-amber-500 text-white text-sm font-medium rounded-lg cursor-pointer hover:bg-amber-600 transition-colors">
                      <Upload className="w-4 h-4" />
                      <span>选择音频文件</span>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-xs text-stone-400 mt-3">
                      支持 MP3, WAV, OGG, FLAC, AAC, M4A 格式
                    </p>
                  </div>

                  {audioFiles.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-medium text-stone-700">已上传音频</h4>
                      {audioFiles.map((audio) => (
                        <div
                          key={audio.id}
                          className="flex items-center justify-between p-3 bg-stone-50 rounded-lg"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                              <Mic className="w-5 h-5 text-amber-600" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-stone-700">{audio.fileName}</p>
                              <p className="text-xs text-stone-400">
                                {Math.round(audio.duration / 60)}分{audio.duration % 60}秒 · {(audio.fileSize / 1024 / 1024).toFixed(1)} MB
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'transcript' && (
            <div className="space-y-4">
              {!isEdit && (
                <div className="p-4 bg-amber-50 rounded-lg text-amber-700 text-sm">
                  请先保存故事并上传音频后再导入逐字稿
                </div>
              )}

              {isEdit && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                      导入格式
                    </label>
                    <div className="flex space-x-4">
                      {[
                        { value: 'text', label: '纯文本（自动对齐）' },
                        { value: 'srt', label: 'SRT 字幕' },
                        { value: 'vtt', label: 'VTT 字幕' },
                      ].map((opt) => (
                        <label key={opt.value} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="radio"
                            value={opt.value}
                            checked={transcriptFormat === opt.value}
                            onChange={(e) => setTranscriptFormat(e.target.value)}
                            className="text-amber-500 focus:ring-amber-500"
                          />
                          <span className="text-sm text-stone-600">{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                      逐字稿内容
                    </label>
                    <textarea
                      value={transcriptText}
                      onChange={(e) => setTranscriptText(e.target.value)}
                      rows={10}
                      placeholder={
                        transcriptFormat === 'text'
                          ? '请粘贴故事文本内容，系统将自动按句子分割并估算时间戳...'
                          : '请粘贴带时间戳的字幕内容...'
                      }
                      className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 font-mono text-sm resize-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleImportTranscript}
                    className="px-4 py-2 bg-amber-500 text-white text-sm font-medium rounded-lg hover:bg-amber-600 transition-colors"
                  >
                    导入逐字稿
                  </button>

                  {transcripts.length > 0 && (
                    <div className="mt-6">
                      <h4 className="font-medium text-stone-700 mb-3">
                        当前逐字稿（{transcripts.length} 段）
                      </h4>
                      <div className="max-h-64 overflow-y-auto space-y-2 border border-stone-200 rounded-lg p-3">
                        {transcripts.slice(0, 10).map((t, i) => (
                          <div key={t.id || i} className="text-sm">
                            <span className="text-xs text-amber-600 font-mono">
                              [{Math.floor(t.startTime / 60)}:{String(Math.floor(t.startTime % 60)).padStart(2, '0')}]
                            </span>
                            <span className="text-stone-600 ml-2">{t.text}</span>
                          </div>
                        ))}
                        {transcripts.length > 10 && (
                          <p className="text-xs text-stone-400 text-center pt-2">
                            ... 还有 {transcripts.length - 10} 段
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'tags' && (
            <div className="space-y-6">
              {tagCategories.map((category) => (
                <div key={category.id}>
                  <h4 className="font-medium text-stone-700 mb-3" style={{ color: category.color }}>
                    {category.name}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {category.tags?.map((tag) => (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => handleTagToggle(tag.id)}
                        className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                          selectedTags.includes(tag.id)
                            ? 'bg-amber-100 border-amber-300 text-amber-700'
                            : 'bg-white border-stone-200 text-stone-600 hover:border-amber-300'
                        }`}
                      >
                        {tag.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-stone-100 flex justify-end space-x-3">
            <Link
              to="/admin/stories"
              className="px-5 py-2.5 text-sm text-stone-600 bg-stone-100 rounded-lg hover:bg-stone-200 transition-colors"
            >
              取消
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all disabled:opacity-70"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? '保存中...' : '保存'}</span>
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
