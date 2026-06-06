-- ============================================
-- 民间故事口述历史归档平台 - 数据库初始化脚本
-- 数据库: PostgreSQL
-- 版本: 1.0
-- ============================================

-- 扩展: 用于全文搜索
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. 用户表 (用于JWT认证)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    role VARCHAR(20) NOT NULL DEFAULT 'user', -- admin, expert, user
    avatar_url VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 2. 讲述者档案表
-- ============================================
CREATE TABLE IF NOT EXISTS narrators (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    gender VARCHAR(10),
    birth_year INTEGER,
    birth_place VARCHAR(200),
    ethnicity VARCHAR(50),
    occupation VARCHAR(100),
    dialect VARCHAR(100),
    biography TEXT,
    portrait_url VARCHAR(255),
    contact_info TEXT,
    recorded_by UUID REFERENCES users(id),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_narrators_name ON narrators USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_narrators_birth_place ON narrators USING gin (birth_place gin_trgm_ops);

-- ============================================
-- 3. 故事表
-- ============================================
CREATE TABLE IF NOT EXISTS stories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    original_title VARCHAR(200),
    summary TEXT,
    narrator_id UUID REFERENCES narrators(id) ON DELETE SET NULL,
    collector_id UUID REFERENCES users(id) ON DELETE SET NULL,
    collection_date DATE,
    collection_place VARCHAR(200),
    language VARCHAR(50),
    duration INTEGER, -- 秒
    status VARCHAR(20) NOT NULL DEFAULT 'draft', -- draft, published, archived
    is_public BOOLEAN NOT NULL DEFAULT true,
    view_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_stories_title ON stories USING gin (title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_stories_summary ON stories USING gin (summary gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_stories_narrator_id ON stories(narrator_id);
CREATE INDEX IF NOT EXISTS idx_stories_status ON stories(status);
CREATE INDEX IF NOT EXISTS idx_stories_is_public ON stories(is_public);
CREATE INDEX IF NOT EXISTS idx_stories_created_at ON stories(created_at);

-- ============================================
-- 4. 音频元数据表
-- ============================================
CREATE TABLE IF NOT EXISTS audio_metadata (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT NOT NULL, -- 字节
    mime_type VARCHAR(100) NOT NULL,
    duration INTEGER NOT NULL, -- 秒
    sample_rate INTEGER, -- Hz
    bit_rate INTEGER, -- kbps
    channels INTEGER,
    format VARCHAR(50),
    waveform_data JSONB, -- 波形数据用于前端显示
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audio_metadata_story_id ON audio_metadata(story_id);

-- ============================================
-- 5. 故事逐字稿表 (带时间戳)
-- ============================================
CREATE TABLE IF NOT EXISTS story_transcripts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    audio_id UUID REFERENCES audio_metadata(id) ON DELETE SET NULL,
    start_time DECIMAL(10,3) NOT NULL, -- 起始时间(秒)
    end_time DECIMAL(10,3) NOT NULL, -- 结束时间(秒)
    text TEXT NOT NULL,
    speaker_label VARCHAR(50), -- 说话人标签
    confidence DECIMAL(5,4), -- 识别置信度
    is_verified BOOLEAN NOT NULL DEFAULT false,
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_transcripts_story_id ON story_transcripts(story_id);
CREATE INDEX IF NOT EXISTS idx_transcripts_audio_id ON story_transcripts(audio_id);
CREATE INDEX IF NOT EXISTS idx_transcripts_start_time ON story_transcripts(start_time);
CREATE INDEX IF NOT EXISTS idx_transcripts_text ON story_transcripts USING gin (text gin_trgm_ops);

-- ============================================
-- 6. 标签分类表 (标签维度)
-- ============================================
CREATE TABLE IF NOT EXISTS tag_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL, -- region, genre, theme, character
    description TEXT,
    icon VARCHAR(100),
    color VARCHAR(20),
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 7. 标签表 (支持层级结构)
-- ============================================
CREATE TABLE IF NOT EXISTS tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES tag_categories(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES tags(id) ON DELETE SET NULL,
    name VARCHAR(100) NOT NULL,
    name_en VARCHAR(100),
    description TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tags_category_id ON tags(category_id);
CREATE INDEX IF NOT EXISTS idx_tags_parent_id ON tags(parent_id);
CREATE INDEX IF NOT EXISTS idx_tags_name ON tags USING gin (name gin_trgm_ops);

-- ============================================
-- 8. 故事标签关联表
-- ============================================
CREATE TABLE IF NOT EXISTS story_tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    tagged_by UUID REFERENCES users(id),
    tagged_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(story_id, tag_id)
);

CREATE INDEX IF NOT EXISTS idx_story_tags_story_id ON story_tags(story_id);
CREATE INDEX IF NOT EXISTS idx_story_tags_tag_id ON story_tags(tag_id);

-- ============================================
-- 9. 故事收藏表
-- ============================================
CREATE TABLE IF NOT EXISTS story_favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, story_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON story_favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_story_id ON story_favorites(story_id);

-- ============================================
-- 视图: 故事详情视图 (带标签聚合)
-- ============================================
CREATE OR REPLACE VIEW story_details AS
SELECT 
    s.*,
    n.name AS narrator_name,
    n.birth_place AS narrator_birth_place,
    n.dialect AS narrator_dialect,
    u.full_name AS collector_name,
    (
        SELECT jsonb_agg(jsonb_build_object(
            'id', t.id,
            'name', t.name,
            'category_id', t.category_id,
            'category_code', tc.code,
            'category_name', tc.name
        ))
        FROM story_tags st
        JOIN tags t ON st.tag_id = t.id
        JOIN tag_categories tc ON t.category_id = tc.id
        WHERE st.story_id = s.id AND t.is_active = true AND tc.is_active = true
    ) AS tags,
    (
        SELECT jsonb_agg(jsonb_build_object(
            'id', am.id,
            'file_name', am.file_name,
            'duration', am.duration,
            'mime_type', am.mime_type
        ))
        FROM audio_metadata am
        WHERE am.story_id = s.id
    ) AS audio_files
FROM stories s
LEFT JOIN narrators n ON s.narrator_id = n.id
LEFT JOIN users u ON s.collector_id = u.id;

-- ============================================
-- 触发器: 自动更新 updated_at 字段
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
    t text;
BEGIN
    FOREACH t IN ARRAY ARRAY[
        'users', 'narrators', 'stories', 'audio_metadata',
        'story_transcripts', 'tags', 'tag_categories'
    ]
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS update_%s_updated_at ON %I', t, t);
        EXECUTE format('
            CREATE TRIGGER update_%s_updated_at
            BEFORE UPDATE ON %I
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column()
        ', t, t);
    END LOOP;
END;
$$;

-- ============================================
-- 初始数据
-- ============================================

-- 插入默认管理员用户 (密码: admin123456，实际使用时请修改)
INSERT INTO users (username, email, password_hash, full_name, role)
VALUES ('admin', 'admin@example.com', '$2b$10$tqfH1kCo3K7aTkZrej6bUu2uEnmzVJAM2jaypC9EQMnBXQdMWSCdu', '系统管理员', 'admin')
ON CONFLICT (username) DO NOTHING;

-- 插入标签分类
INSERT INTO tag_categories (name, code, description, color, sort_order)
VALUES 
    ('地域', 'region', '故事发生或流传的地域', '#3B82F6', 1),
    ('流派', 'genre', '故事的体裁流派', '#10B981', 2),
    ('主题', 'theme', '故事的主题内容', '#F59E0B', 3),
    ('人物', 'character', '故事中的主要人物', '#EF4444', 4)
ON CONFLICT (code) DO NOTHING;

-- 插入示例标签 (地域层级)
WITH region_cat AS (SELECT id FROM tag_categories WHERE code = 'region')
INSERT INTO tags (category_id, parent_id, name, name_en, sort_order)
SELECT 
    region_cat.id,
    NULL,
    '华北地区',
    'North China',
    1
FROM region_cat
ON CONFLICT DO NOTHING;

WITH region_cat AS (SELECT id FROM tag_categories WHERE code = 'region'),
     parent_tag AS (SELECT id FROM tags WHERE name = '华北地区' AND category_id = region_cat.id)
INSERT INTO tags (category_id, parent_id, name, name_en, sort_order)
SELECT 
    region_cat.id,
    parent_tag.id,
    unnest(ARRAY['北京市', '天津市', '河北省', '山西省', '内蒙古自治区']),
    unnest(ARRAY['Beijing', 'Tianjin', 'Hebei', 'Shanxi', 'Inner Mongolia']),
    unnest(ARRAY[1, 2, 3, 4, 5])
FROM region_cat, parent_tag
ON CONFLICT DO NOTHING;

-- 插入示例标签 (流派)
WITH genre_cat AS (SELECT id FROM tag_categories WHERE code = 'genre')
INSERT INTO tags (category_id, parent_id, name, name_en, sort_order)
SELECT 
    genre_cat.id,
    NULL,
    unnest(ARRAY['神话传说', '民间故事', '寓言童话', '历史传奇', '爱情故事', '英雄传说']),
    unnest(ARRAY['Myth', 'Folk Tale', 'Fable', 'Historical Legend', 'Love Story', 'Hero Legend']),
    unnest(ARRAY[1, 2, 3, 4, 5, 6])
FROM genre_cat
ON CONFLICT DO NOTHING;

-- 插入示例标签 (主题)
WITH theme_cat AS (SELECT id FROM tag_categories WHERE code = 'theme')
INSERT INTO tags (category_id, parent_id, name, name_en, sort_order)
SELECT 
    theme_cat.id,
    NULL,
    unnest(ARRAY['勤劳智慧', '惩恶扬善', '忠孝节义', '自然崇拜', '祖先崇拜', '节日习俗']),
    unnest(ARRAY['Diligence', 'Justice', 'Loyalty', 'Nature Worship', 'Ancestor Worship', 'Festival Custom']),
    unnest(ARRAY[1, 2, 3, 4, 5, 6])
FROM theme_cat
ON CONFLICT DO NOTHING;
