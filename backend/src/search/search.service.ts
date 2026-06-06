import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { Story } from '../entities/story.entity';
import { StoryTranscript } from '../entities/story-transcript.entity';
import { Narrator } from '../entities/narrator.entity';
import { Tag } from '../entities/tag.entity';

export interface SearchResult {
  stories: any[];
  transcripts: any[];
  narrators: any[];
  tags: any[];
  total: number;
}

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(Story)
    private storyRepository: Repository<Story>,
    @InjectRepository(StoryTranscript)
    private transcriptRepository: Repository<StoryTranscript>,
    @InjectRepository(Narrator)
    private narratorRepository: Repository<Narrator>,
    @InjectRepository(Tag)
    private tagRepository: Repository<Tag>,
  ) {}

  async globalSearch(
    keyword: string,
    options: {
      page?: number;
      limit?: number;
      tagIds?: string[];
      category?: string;
    } = {},
  ): Promise<SearchResult> {
    const { page = 1, limit = 20, tagIds = [], category } = options;

    const storyResults = await this.searchStories(keyword, tagIds, page, limit);

    const transcriptResults = category === 'text' || !category
      ? await this.searchTranscripts(keyword, page, limit)
      : [];

    const narratorResults = category === 'narrator' || !category
      ? await this.searchNarrators(keyword, page, limit)
      : [];

    const tagResults = category === 'tag' || !category
      ? await this.searchTags(keyword, page, limit)
      : [];

    const total =
      storyResults.total +
      (transcriptResults as any).total +
      (narratorResults as any).total +
      (tagResults as any).total;

    return {
      stories: storyResults.data,
      transcripts: (transcriptResults as any).data || transcriptResults,
      narrators: (narratorResults as any).data || narratorResults,
      tags: (tagResults as any).data || tagResults,
      total,
    };
  }

  private async searchStories(keyword: string, tagIds: string[], page: number, limit: number) {
    const qb = this.storyRepository.createQueryBuilder('story');

    qb.leftJoinAndSelect('story.narrator', 'narrator');
    qb.leftJoinAndSelect('story.storyTags', 'storyTags');
    qb.leftJoinAndSelect('storyTags.tag', 'tag');

    qb.where('story.isPublic = :isPublic', { isPublic: true });
    qb.andWhere('story.status = :status', { status: 'published' });

    if (keyword) {
      qb.andWhere(
        new Brackets(qb2 => {
          qb2.where('story.title ILIKE :keyword', { keyword: `%${keyword}%` });
          qb2.orWhere('story.summary ILIKE :keyword', { keyword: `%${keyword}%` });
          qb2.orWhere('narrator.name ILIKE :keyword', { keyword: `%${keyword}%` });
        }),
      );
    }

    if (tagIds && tagIds.length > 0) {
      qb.andWhere(qb2 => {
        const subQuery = qb2
          .subQuery()
          .select('DISTINCT st.story_id')
          .from('story_tags', 'st')
          .where('st.tag_id IN (:...tagIds)', { tagIds })
          .getQuery();
        return 'story.id IN ' + subQuery;
      });
    }

    qb.orderBy('story.createdAt', 'DESC');
    qb.skip((page - 1) * limit);
    qb.take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data: data.map(s => ({
        id: s.id,
        title: s.title,
        summary: s.summary,
        duration: s.duration,
        viewCount: s.viewCount,
        createdAt: s.createdAt,
        narrator: s.narrator ? { id: s.narrator.id, name: s.narrator.name } : null,
        tags: s.storyTags?.map(st => st.tag) || [],
      })),
      total,
    };
  }

  private async searchTranscripts(keyword: string, page: number, limit: number) {
    if (!keyword) return { data: [], total: 0 };

    const qb = this.transcriptRepository.createQueryBuilder('t');
    qb.leftJoinAndSelect('t.story', 'story');
    qb.leftJoinAndSelect('t.audio', 'audio');

    qb.where('t.text ILIKE :keyword', { keyword: `%${keyword}%` });
    qb.andWhere('story.isPublic = :isPublic', { isPublic: true });
    qb.andWhere('story.status = :status', { status: 'published' });

    qb.orderBy('t.startTime', 'ASC');
    qb.skip((page - 1) * limit);
    qb.take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data: data.map(t => ({
        id: t.id,
        text: t.text,
        startTime: t.startTime,
        endTime: t.endTime,
        storyId: t.storyId,
        storyTitle: t.story?.title,
        audioId: t.audioId,
      })),
      total,
    };
  }

  private async searchNarrators(keyword: string, page: number, limit: number) {
    if (!keyword) return { data: [], total: 0 };

    const qb = this.narratorRepository.createQueryBuilder('narrator');
    qb.where('narrator.isActive = :isActive', { isActive: true });
    qb.andWhere('(narrator.name ILIKE :keyword OR narrator.birthPlace ILIKE :keyword)', {
      keyword: `%${keyword}%`,
    });
    qb.orderBy('narrator.createdAt', 'DESC');
    qb.skip((page - 1) * limit);
    qb.take(limit);

    const [data, total] = await qb.getManyAndCount();

    return { data, total };
  }

  private async searchTags(keyword: string, page: number, limit: number) {
    if (!keyword) return { data: [], total: 0 };

    const qb = this.tagRepository.createQueryBuilder('tag');
    qb.leftJoinAndSelect('tag.category', 'category');

    qb.where('tag.name ILIKE :keyword', { keyword: `%${keyword}%` });
    qb.andWhere('tag.isActive = :isActive', { isActive: true });
    qb.andWhere('category.isActive = :catActive', { catActive: true });

    qb.orderBy('tag.name', 'ASC');
    qb.skip((page - 1) * limit);
    qb.take(limit);

    const [data, total] = await qb.getManyAndCount();

    return { data, total };
  }

  async advancedSearch(params: {
    keyword?: string;
    tagIds?: string[];
    narratorId?: string;
    dateFrom?: string;
    dateTo?: string;
    durationMin?: number;
    durationMax?: number;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
  }) {
    const {
      keyword,
      tagIds = [],
      narratorId,
      dateFrom,
      dateTo,
      durationMin,
      durationMax,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = params;

    const qb = this.storyRepository.createQueryBuilder('story');
    qb.leftJoinAndSelect('story.narrator', 'narrator');
    qb.leftJoinAndSelect('story.storyTags', 'storyTags');
    qb.leftJoinAndSelect('storyTags.tag', 'tag');

    qb.where('story.isPublic = :isPublic', { isPublic: true });
    qb.andWhere('story.status = :status', { status: 'published' });

    if (keyword) {
      qb.andWhere(
        new Brackets(qb2 => {
          qb2.where('story.title ILIKE :keyword', { keyword: `%${keyword}%` });
          qb2.orWhere('story.summary ILIKE :keyword', { keyword: `%${keyword}%` });
          qb2.orWhere('narrator.name ILIKE :keyword', { keyword: `%${keyword}%` });
        }),
      );
    }

    if (narratorId) {
      qb.andWhere('story.narratorId = :narratorId', { narratorId });
    }

    if (tagIds.length > 0) {
      qb.andWhere(qb2 => {
        const subQuery = qb2
          .subQuery()
          .select('DISTINCT st.story_id')
          .from('story_tags', 'st')
          .where('st.tag_id IN (:...tagIds)', { tagIds })
          .groupBy('st.story_id')
          .having('COUNT(DISTINCT st.tag_id) = :count', { count: tagIds.length })
          .getQuery();
        return 'story.id IN ' + subQuery;
      });
    }

    if (dateFrom) {
      qb.andWhere('story.createdAt >= :dateFrom', { dateFrom });
    }

    if (dateTo) {
      qb.andWhere('story.createdAt <= :dateTo', { dateTo });
    }

    if (durationMin) {
      qb.andWhere('story.duration >= :durationMin', { durationMin });
    }

    if (durationMax) {
      qb.andWhere('story.duration <= :durationMax', { durationMax });
    }

    const validSortFields = ['createdAt', 'updatedAt', 'viewCount', 'title', 'duration'];
    const orderField = validSortFields.includes(sortBy) ? `story.${sortBy}` : 'story.createdAt';
    qb.orderBy(orderField, sortOrder);

    qb.skip((page - 1) * limit);
    qb.take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data: data.map(s => ({
        id: s.id,
        title: s.title,
        summary: s.summary,
        duration: s.duration,
        viewCount: s.viewCount,
        createdAt: s.createdAt,
        narrator: s.narrator ? { id: s.narrator.id, name: s.narrator.name } : null,
        tags: s.storyTags?.map(st => st.tag) || [],
      })),
      total,
      page,
      limit,
    };
  }

  async getStats() {
    const storyCount = await this.storyRepository.count({
      where: { isPublic: true, status: 'published' },
    });

    const narratorCount = await this.narratorRepository.count({
      where: { isActive: true },
    });

    const tagCount = await this.tagRepository.count({
      where: { isActive: true },
    });

    const totalDuration = await this.storyRepository
      .createQueryBuilder('story')
      .select('SUM(story.duration)', 'total')
      .where('story.isPublic = :isPublic', { isPublic: true })
      .andWhere('story.status = :status', { status: 'published' })
      .getRawOne();

    return {
      storyCount,
      narratorCount,
      tagCount,
      totalDuration: totalDuration?.total ? parseInt(totalDuration.total, 10) : 0,
    };
  }
}
