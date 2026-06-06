import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Heart, Share2, Download, Clock, Eye, User, MapPin, Tag, BookOpen, Mic } from 'lucide-react';
import api from '../utils/api';
import WaveformPlayer from '../components/WaveformPlayer';
import TranscriptView from '../components/TranscriptView';
import { formatDuration, formatDate, formatNumber, cn } from '../utils/helpers';

export default function StoryDetail() {
  const { id } = useParams();
  const [story, setStory] = useState(null);
  const [transcripts, setTranscripts] = useState([]);
  const [audioFiles, setAudioFiles] = useState([]);
  const [currentAudio, setCurrentAudio] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [waveformData, setWaveformData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [activeTab, setActiveTab] = useState('transcript');

  useEffect(() => {
    if (id) {
      loadStory();
    }
  }, [id]);

  const loadStory = async () => {
    setLoading(true);
    try {
      const [storyRes, transcriptRes] = await Promise.all([
        api.get(`/stories/${id}`),
        api.get(`/stories/${id}/transcripts`),
      ]);

      setStory(storyRes.data);
      setTranscripts(transcriptRes.data);

      if (storyRes.data.audioFiles && storyRes.data.audioFiles.length > 0) {
        setAudioFiles(storyRes.data.audioFiles);
        setCurrentAudio(storyRes.data.audioFiles[0]);
        loadWaveform(storyRes.data.audioFiles[0].id);
      }
    } catch (err) {
      console.error('加载故事失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadWaveform = async (audioId) => {
    try {
      const { data } = await api.get(`/audio/${audioId}/waveform`);
      setWaveformData(data.waveformData);
    } catch (err) {
      console.error('加载波形失败:', err);
    }
  };

  const handleTimeUpdate = (time) => {
    setCurrentTime(time);
  };

  const handleSegmentClick = (startTime) => {
    const audio = document.querySelector('audio');
    if (audio) {
      audio.currentTime = startTime;
    }
  };

  const handleAudioChange = (audio) => {
    setCurrentAudio(audio);
    setCurrentTime(0);
    loadWaveform(audio.id);
  };

  const searchInTranscript = async (keyword) => {
    if (!keyword) {
      return transcripts;
    }
    try {
      const { data } = await api.get(`/stories/${id}/transcripts/search`, {
        params: { keyword },
      });
      return data;
    } catch (err) {
      console.error('搜索失败:', err);
      return transcripts;
    }
  };

  const tagsByCategory = (story?.tags || []).reduce((acc, tag) => {
    const category = tag.category || { name: '其他', code: 'other' };
    if (!acc[category.code]) {
      acc[category.code] = { category, tags: [] };
    }
    acc[category.code].tags.push(tag);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-stone-200 rounded w-48" />
          <div className="h-10 bg-stone-200 rounded w-3/4" />
          <div className="h-32 bg-stone-200 rounded-xl" />
          <div className="grid grid-cols-3 gap-4">
            <div className="h-24 bg-stone-200 rounded-xl" />
            <div className="h-24 bg-stone-200 rounded-xl" />
            <div className="h-24 bg-stone-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="text-center py-16">
        <h3 className="text-lg font-medium text-stone-700">故事不存在</h3>
      </div>
    );
  }

  const audioUrl = currentAudio ? `/uploads/${currentAudio.filePath}` : '';

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <Link
          to="/search"
          className="inline-flex items-center text-stone-500 hover:text-stone-700 mb-4 text-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          返回列表
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-stone-800 font-serif mb-2">
                    {story.title}
                  </h1>
                  {story.originalTitle && (
                    <p className="text-stone-400 text-sm">{story.originalTitle}</p>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setIsLiked(!isLiked)}
                    className={cn(
                      'p-2 rounded-lg transition-colors',
                      isLiked ? 'bg-red-50 text-red-500' : 'bg-stone-50 text-stone-400 hover:text-red-500'
                    )}
                  >
                    <Heart className={cn('w-5 h-5', isLiked && 'fill-current')} />
                  </button>
                  <button className="p-2 bg-stone-50 text-stone-400 hover:text-stone-600 rounded-lg transition-colors">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {story.summary && (
                <p className="text-stone-600 leading-relaxed mb-6">{story.summary}</p>
              )}

              <div className="flex flex-wrap gap-4 text-sm text-stone-500">
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>{formatDuration(story.duration)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Eye className="w-4 h-4" />
                  <span>{formatNumber(story.viewCount)} 次播放</span>
                </div>
                <div className="flex items-center space-x-1">
                  <BookOpen className="w-4 h-4" />
                  <span>{formatDate(story.createdAt)}</span>
                </div>
              </div>
            </div>

            {currentAudio && (
              <WaveformPlayer
                audioUrl={audioUrl}
                waveformData={waveformData}
                duration={currentAudio.duration}
                onTimeUpdate={handleTimeUpdate}
              />
            )}

            {audioFiles.length > 1 && (
              <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-4">
                <h3 className="text-sm font-medium text-stone-700 mb-3">音频版本</h3>
                <div className="space-y-2">
                  {audioFiles.map((audio) => (
                    <button
                      key={audio.id}
                      onClick={() => handleAudioChange(audio)}
                      className={cn(
                        'w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors',
                        currentAudio?.id === audio.id
                          ? 'bg-amber-50 border border-amber-200'
                          : 'bg-stone-50 hover:bg-stone-100 border border-transparent'
                      )}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                          <Mic className="w-5 h-5 text-amber-500" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-stone-700">{audio.fileName}</p>
                          <p className="text-xs text-stone-400">
                            {formatDuration(audio.duration)} · {(audio.fileSize / 1024 / 1024).toFixed(1)} MB
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
              <div className="flex border-b border-stone-100">
                {[
                  { key: 'transcript', label: '逐字稿', icon: BookOpen },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      'flex-1 flex items-center justify-center space-x-2 py-3 text-sm font-medium transition-colors',
                      activeTab === tab.key
                        ? 'text-amber-600 border-b-2 border-amber-500 bg-amber-50/50'
                        : 'text-stone-500 hover:text-stone-700'
                    )}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="p-4 h-[500px] overflow-hidden">
                {activeTab === 'transcript' && (
                  <TranscriptView
                    transcripts={transcripts}
                    currentTime={currentTime}
                    onSegmentClick={handleSegmentClick}
                  />
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {story.narrator && (
              <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-5">
                <h3 className="text-sm font-medium text-stone-500 mb-3">讲述者</h3>
                <Link
                  to={`/narrator/${story.narrator.id}`}
                  className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
                >
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                    <User className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-stone-800">{story.narrator.name}</p>
                    {story.narrator.birthPlace && (
                      <p className="text-sm text-stone-500 flex items-center space-x-1">
                        <MapPin className="w-3 h-3" />
                        <span>{story.narrator.birthPlace}</span>
                      </p>
                    )}
                    {story.narrator.dialect && (
                      <p className="text-xs text-stone-400">{story.narrator.dialect}</p>
                    )}
                  </div>
                </Link>
              </div>
            )}

            {Object.keys(tagsByCategory).length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-5">
                <h3 className="text-sm font-medium text-stone-500 mb-4 flex items-center space-x-2">
                  <Tag className="w-4 h-4" />
                  <span>标签</span>
                </h3>
                <div className="space-y-4">
                  {Object.entries(tagsByCategory).map(([code, { category, tags }]) => (
                    <div key={code}>
                      <p
                        className="text-xs font-medium mb-2"
                        style={{ color: category.color }}
                      >
                        {category.name}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {tags.map((tag) => (
                          <span
                            key={tag.id}
                            className="px-3 py-1 text-xs bg-stone-100 text-stone-600 rounded-full hover:bg-stone-200 cursor-pointer transition-colors"
                          >
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-100">
              <h3 className="font-bold text-stone-800 mb-2">收藏故事</h3>
              <p className="text-sm text-stone-600 mb-4">
                将这个故事加入收藏，方便以后随时收听
              </p>
              <button className="w-full py-2.5 bg-white text-amber-600 font-medium rounded-xl hover:bg-amber-50 transition-colors border border-amber-200">
                收藏故事
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-5">
              <h3 className="font-bold text-stone-800 mb-4">下载资源</h3>
              <div className="space-y-2">
                <button className="w-full flex items-center justify-between p-3 bg-stone-50 hover:bg-stone-100 rounded-xl transition-colors">
                  <div className="flex items-center space-x-2">
                    <Download className="w-4 h-4 text-stone-500" />
                    <span className="text-sm text-stone-600">SRT 字幕</span>
                  </div>
                  <span className="text-xs text-stone-400">.srt</span>
                </button>
                <button className="w-full flex items-center justify-between p-3 bg-stone-50 hover:bg-stone-100 rounded-xl transition-colors">
                  <div className="flex items-center space-x-2">
                    <Download className="w-4 h-4 text-stone-500" />
                    <span className="text-sm text-stone-600">纯文本</span>
                  </div>
                  <span className="text-xs text-stone-400">.txt</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
