import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, User, Mic, BookOpen } from 'lucide-react';
import api from '../utils/api';
import StoryCard from '../components/StoryCard';
import { formatDate } from '../utils/helpers';

export default function NarratorDetail() {
  const { id } = useParams();
  const [narrator, setNarrator] = useState(null);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadNarrator();
    }
  }, [id]);

  const loadNarrator = async () => {
    setLoading(true);
    try {
      const [narratorRes, storiesRes] = await Promise.all([
        api.get(`/narrators/${id}`),
        api.get('/stories', { params: { narratorId: id, limit: 20 } }),
      ]);
      setNarrator(narratorRes.data);
      setStories(storiesRes.data.data || []);
    } catch (err) {
      console.error('加载讲述者失败:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-6 bg-stone-200 rounded w-24" />
          <div className="h-32 bg-stone-200 rounded-2xl" />
          <div className="h-8 bg-stone-200 rounded w-32" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-40 bg-stone-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!narrator) {
    return (
      <div className="text-center py-16">
        <h3 className="text-lg font-medium text-stone-700">讲述者不存在</h3>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <Link
          to="/search"
          className="inline-flex items-center text-stone-500 hover:text-stone-700 mb-6 text-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          返回列表
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-8 text-white">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur">
                <User className="w-12 h-12 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold font-serif mb-2">{narrator.name}</h1>
                <div className="flex flex-wrap gap-4 text-white/80 text-sm">
                  {narrator.gender && (
                    <span className="flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>{narrator.gender}</span>
                    </span>
                  )}
                  {narrator.birthYear && (
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>{narrator.birthYear}年生</span>
                    </span>
                  )}
                  {narrator.birthPlace && (
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>{narrator.birthPlace}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {narrator.ethnicity && (
                <div className="bg-stone-50 rounded-xl p-4">
                  <p className="text-xs text-stone-500 mb-1">民族</p>
                  <p className="font-medium text-stone-800">{narrator.ethnicity}</p>
                </div>
              )}
              {narrator.occupation && (
                <div className="bg-stone-50 rounded-xl p-4">
                  <p className="text-xs text-stone-500 mb-1">职业</p>
                  <p className="font-medium text-stone-800">{narrator.occupation}</p>
                </div>
              )}
              {narrator.dialect && (
                <div className="bg-stone-50 rounded-xl p-4">
                  <p className="text-xs text-stone-500 mb-1">方言</p>
                  <p className="font-medium text-stone-800">{narrator.dialect}</p>
                </div>
              )}
            </div>

            {narrator.biography && (
              <div className="mt-6">
                <h3 className="font-bold text-stone-800 mb-3 flex items-center space-x-2">
                  <BookOpen className="w-5 h-5 text-purple-500" />
                  <span>简介</span>
                </h3>
                <p className="text-stone-600 leading-relaxed whitespace-pre-line">
                  {narrator.biography}
                </p>
              </div>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-stone-800 mb-4 flex items-center space-x-2 font-serif">
            <Mic className="w-5 h-5 text-amber-500" />
            <span>讲述的故事</span>
            <span className="text-sm font-normal text-stone-400">({stories.length})</span>
          </h2>

          {stories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {stories.map((story) => (
                <StoryCard key={story.id} story={story} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-xl border border-stone-200">
              <p className="text-stone-400">暂无故事</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
