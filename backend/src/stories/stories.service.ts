import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, In, Brackets } from 'typeorm';
import { Story } from '../entities/story.entity';
import { StoryTranscript } from '../entities/story-transcript.entity';
import { StoryTag } from '../entities/story-tag.entity';
import { CreateStoryDto, UpdateStoryDto, QueryStoryDto, BatchCreateTranscriptsDto } from './dto/story.dto';

@Injectable()
export class StoriesService {
  constructor(
    @InjectRepository(Story)
    private storiesRepository: Repository<Story>,
    @InjectRepository(StoryTranscript)
    private transcriptRepository: Repository<StoryTranscript>,
    @InjectRepository(StoryTag)
    private storyTagRepository: Repository<StoryTag>,
  ) {}

  async create(createStoryDto: CreateStoryDto, userId: string) {
    const story = this.storiesRepository.create({
      ...createStoryDto,
      collectorId: userId,
    });
    return this.storiesRepository.save(story);
  }

  async findAll(query: QueryStoryDto, isPublicOnly = true) {
    const {
      keyword,
      narratorId,
      tagIds,
      status,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      page = 1,
      limit = 10,
    } = query;

    const qb = this.storiesRepository.createQueryBuilder('story');

    qb.leftJoinAndSelect('story.narrator', 'narrator');
    qb.leftJoinAndSelect('story.collector', 'collector');
    qb.leftJoinAndSelect('story.storyTags', 'storyTags');
    qb.leftJoinAndSelect('storyTags.tag', 'tag');
    qb.leftJoinAndSelect('tag.category', 'category');
    qb.leftJoinAndSelect('story.audioFiles', 'audioFiles');

    if (isPublicOnly) {
      qb.andWhere('story.isPublic = :isPublic', { isPublic: true });
      qb.andWhere('story.status = :status', { status: 'published' });
    }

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

    if (status) {
      qb.andWhere('story.status = :status', { status });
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

    const validSortFields = ['createdAt', 'updatedAt', 'viewCount', 'title', 'duration'];
    const orderField = validSortFields.includes(sortBy) ? `story.${sortBy}` : 'story.createdAt';
    qb.orderBy(orderField, sortOrder as 'ASC' | 'DESC');

    qb.skip((page - 1) * limit);
    qb.take(limit);

    const [data, total] = await qb.getManyAndCount();

    const stories = data.map(story => ({
      ...story,
      tags: story.storyTags?.map(st => st.tag) || [],
    }));

    return { data: stories, total, page, limit };
  }

  async findOne(id: string, isPublicOnly = true) {
    const qb = this.storiesRepository.createQueryBuilder('story');

    qb.leftJoinAndSelect('story.narrator', 'narrator');
    qb.leftJoinAndSelect('story.collector', 'collector');
    qb.leftJoinAndSelect('story.storyTags', 'storyTags');
    qb.leftJoinAndSelect('storyTags.tag', 'tag');
    qb.leftJoinAndSelect('tag.category', 'category');
    qb.leftJoinAndSelect('story.audioFiles', 'audioFiles');

    qb.where('story.id = :id', { id });

    if (isPublicOnly) {
      qb.andWhere('story.isPublic = :isPublic', { isPublic: true });
      qb.andWhere('story.status = :status', { status: 'published' });
    }

    const story = await qb.getOne();
    if (!story) {
      throw new NotFoundException('故事不存在');
    }

    await this.storiesRepository.increment({ id }, 'viewCount', 1);

    return {
      ...story,
      tags: story.storyTags?.map(st => st.tag) || [],
    };
  }

  async update(id: string, updateStoryDto: UpdateStoryDto, userId: string, userRole: string) {
    const story = await this.storiesRepository.findOne({ where: { id } });
    if (!story) {
      throw new NotFoundException('故事不存在');
    }

    if (story.collectorId !== userId && userRole !== 'admin' && userRole !== 'expert') {
      throw new ForbiddenException('无权限修改此故事');
    }

    await this.storiesRepository.update(id, updateStoryDto);
    return this.findOne(id, false);
  }

  async remove(id: string, userId: string, userRole: string) {
    const story = await this.storiesRepository.findOne({ where: { id } });
    if (!story) {
      throw new NotFoundException('故事不存在');
    }

    if (story.collectorId !== userId && userRole !== 'admin') {
      throw new ForbiddenException('无权限删除此故事');
    }

    await this.storiesRepository.update(id, { status: 'archived' });
    return { message: '删除成功' };
  }

  async getTranscripts(storyId: string) {
    const story = await this.storiesRepository.findOne({ where: { id: storyId } });
    if (!story) {
      throw new NotFoundException('故事不存在');
    }

    return this.transcriptRepository.find({
      where: { storyId },
      order: { startTime: 'ASC' },
      relations: ['audio'],
    });
  }

  async addTranscripts(storyId: string, dto: BatchCreateTranscriptsDto, userId: string) {
    const story = await this.storiesRepository.findOne({ where: { id: storyId } });
    if (!story) {
      throw new NotFoundException('故事不存在');
    }

    const transcripts = dto.transcripts.map(t => ({
      storyId,
      audioId: t.audioId,
      startTime: t.startTime,
      endTime: t.endTime,
      text: t.text,
      speakerLabel: t.speakerLabel,
      verifiedById: userId,
      isVerified: true,
    }));

    await this.transcriptRepository.delete({ storyId });

    const saved = await this.transcriptRepository.save(transcripts as any);

    if (transcripts.length > 0) {
      const lastTranscript = transcripts[transcripts.length - 1];
      await this.storiesRepository.update(storyId, {
        duration: Math.ceil(lastTranscript.endTime),
      });
    }

    return saved;
  }

  async searchInTranscript(storyId: string, keyword: string) {
    const qb = this.transcriptRepository.createQueryBuilder('t');
    qb.where('t.storyId = :storyId', { storyId });
    qb.andWhere('t.text ILIKE :keyword', { keyword: `%${keyword}%` });
    qb.orderBy('t.startTime', 'ASC');
    return qb.getMany();
  }
}
