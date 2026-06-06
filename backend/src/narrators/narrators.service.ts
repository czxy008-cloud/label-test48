import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Narrator } from '../entities/narrator.entity';
import { CreateNarratorDto, UpdateNarratorDto, QueryNarratorDto } from './dto/narrator.dto';

@Injectable()
export class NarratorsService {
  constructor(
    @InjectRepository(Narrator)
    private narratorsRepository: Repository<Narrator>,
  ) {}

  async create(createNarratorDto: CreateNarratorDto, userId: string) {
    const narrator = this.narratorsRepository.create({
      ...createNarratorDto,
      recordedById: userId,
    });
    return this.narratorsRepository.save(narrator);
  }

  async findAll(query: QueryNarratorDto) {
    const { keyword, page = 1, limit = 10 } = query;
    const where: any = { isActive: true };

    if (keyword) {
      where.name = ILike(`%${keyword}%`);
    }

    const [data, total] = await this.narratorsRepository.findAndCount({
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
      relations: ['recordedBy'],
    });

    return { data, total, page, limit };
  }

  async findOne(id: string) {
    const narrator = await this.narratorsRepository.findOne({
      where: { id, isActive: true },
      relations: ['recordedBy', 'stories'],
    });
    if (!narrator) {
      throw new NotFoundException('讲述者不存在');
    }
    return narrator;
  }

  async update(id: string, updateNarratorDto: UpdateNarratorDto) {
    const narrator = await this.narratorsRepository.findOne({ where: { id } });
    if (!narrator) {
      throw new NotFoundException('讲述者不存在');
    }
    await this.narratorsRepository.update(id, updateNarratorDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    const narrator = await this.narratorsRepository.findOne({ where: { id } });
    if (!narrator) {
      throw new NotFoundException('讲述者不存在');
    }
    await this.narratorsRepository.update(id, { isActive: false });
    return { message: '删除成功' };
  }
}
