import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { TagCategory } from '../entities/tag-category.entity';
import { Tag } from '../entities/tag.entity';
import { StoryTag } from '../entities/story-tag.entity';
import {
  CreateTagCategoryDto,
  UpdateTagCategoryDto,
  CreateTagDto,
  UpdateTagDto,
  QueryTagDto,
} from './dto/tag.dto';

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(TagCategory)
    private tagCategoryRepository: Repository<TagCategory>,
    @InjectRepository(Tag)
    private tagRepository: Repository<Tag>,
    @InjectRepository(StoryTag)
    private storyTagRepository: Repository<StoryTag>,
  ) {}

  async createCategory(createDto: CreateTagCategoryDto) {
    const existing = await this.tagCategoryRepository.findOne({
      where: { code: createDto.code },
    });
    if (existing) {
      throw new ConflictException('分类编码已存在');
    }
    const category = this.tagCategoryRepository.create(createDto);
    return this.tagCategoryRepository.save(category);
  }

  async findAllCategories() {
    return this.tagCategoryRepository.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });
  }

  async findAllCategoriesWithTags() {
    const categories = await this.tagCategoryRepository.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });

    const allTags = await this.tagRepository.find({
      where: { isActive: true },
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
    });

    return categories.map(category => {
      const categoryTags = allTags.filter(t => t.categoryId === category.id);
      return {
        ...category,
        tags: this.buildTree(categoryTags),
      };
    });
  }

  async updateCategory(id: string, updateDto: UpdateTagCategoryDto) {
    const category = await this.tagCategoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('标签分类不存在');
    }
    await this.tagCategoryRepository.update(id, updateDto);
    return this.tagCategoryRepository.findOne({ where: { id } });
  }

  async deleteCategory(id: string) {
    const category = await this.tagCategoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('标签分类不存在');
    }
    await this.tagCategoryRepository.update(id, { isActive: false });
    return { message: '删除成功' };
  }

  async createTag(createDto: CreateTagDto) {
    if (createDto.parentId) {
      const parent = await this.tagRepository.findOne({
        where: { id: createDto.parentId },
      });
      if (!parent) {
        throw new NotFoundException('父标签不存在');
      }
    }

    const tag = this.tagRepository.create({
      categoryId: createDto.categoryId,
      parentId: createDto.parentId,
      name: createDto.name,
      nameEn: createDto.nameEn,
      description: createDto.description,
      sortOrder: createDto.sortOrder,
    });
    return this.tagRepository.save(tag);
  }

  async findAllTags(query: QueryTagDto) {
    const { categoryId, keyword, tree = false } = query;
    const where: any = { isActive: true };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (keyword) {
      where.name = ILike(`%${keyword}%`);
    }

    if (tree) {
      const allTags = await this.tagRepository.find({
        where,
        order: { sortOrder: 'ASC', createdAt: 'ASC' },
        relations: ['category'],
      });
      return this.buildTree(allTags);
    }

    const [data, total] = await this.tagRepository.findAndCount({
      where,
      order: { sortOrder: 'ASC', createdAt: 'ASC' },
      relations: ['category', 'parent'],
    });

    return { data, total };
  }

  private buildTree(tags: Tag[]): Tag[] {
    const tagMap = new Map<string, Tag & { children?: Tag[] }>();
    const roots: (Tag & { children?: Tag[] })[] = [];

    tags.forEach(tag => {
      tagMap.set(tag.id, { ...tag, children: [] });
    });

    tags.forEach(tag => {
      const node = tagMap.get(tag.id);
      if (tag.parentId && tagMap.has(tag.parentId)) {
        tagMap.get(tag.parentId).children.push(node);
      } else {
        roots.push(node);
      }
    });

    return roots;
  }

  async findOneTag(id: string) {
    const tag = await this.tagRepository.findOne({
      where: { id, isActive: true },
      relations: ['category', 'parent', 'children'],
    });
    if (!tag) {
      throw new NotFoundException('标签不存在');
    }
    return tag;
  }

  async updateTag(id: string, updateDto: UpdateTagDto) {
    const tag = await this.tagRepository.findOne({ where: { id } });
    if (!tag) {
      throw new NotFoundException('标签不存在');
    }
    if (updateDto.parentId === id) {
      throw new ConflictException('父标签不能是自身');
    }
    await this.tagRepository.update(id, updateDto);
    return this.findOneTag(id);
  }

  async deleteTag(id: string) {
    const tag = await this.tagRepository.findOne({ where: { id } });
    if (!tag) {
      throw new NotFoundException('标签不存在');
    }
    await this.tagRepository.update(id, { isActive: false });
    return { message: '删除成功' };
  }

  async getTagsByCategoryCode(code: string) {
    const category = await this.tagCategoryRepository.findOne({
      where: { code, isActive: true },
    });
    if (!category) {
      throw new NotFoundException('标签分类不存在');
    }
    const tags = await this.tagRepository.find({
      where: { categoryId: category.id, isActive: true },
      order: { sortOrder: 'ASC' },
    });
    return { category, tags: this.buildTree(tags) };
  }

  async assignTagsToStory(storyId: string, tagIds: string[], userId: string) {
    await this.storyTagRepository.delete({ storyId });

    const storyTags = tagIds.map(tagId => ({
      storyId,
      tagId,
      taggedById: userId,
    }));

    if (storyTags.length > 0) {
      await this.storyTagRepository.save(storyTags as any);
    }

    return this.getStoryTags(storyId);
  }

  async getStoryTags(storyId: string) {
    return this.storyTagRepository.find({
      where: { storyId },
      relations: ['tag', 'tag.category'],
    });
  }
}
