import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AudioMetadata } from '../entities/audio-metadata.entity';
import { Story } from '../entities/story.entity';
import { ConfigService } from '@nestjs/config';
import { join, extname } from 'path';
import { mkdirSync, existsSync } from 'fs';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AudioService {
  private uploadDir: string;

  constructor(
    @InjectRepository(AudioMetadata)
    private audioRepository: Repository<AudioMetadata>,
    @InjectRepository(Story)
    private storyRepository: Repository<Story>,
    private configService: ConfigService,
  ) {
    this.uploadDir = this.configService.get('UPLOAD_DIR', './uploads');
  }

  async uploadAudio(storyId: string, file: Express.Multer.File, userId: string) {
    const story = await this.storyRepository.findOne({ where: { id: storyId } });
    if (!story) {
      throw new NotFoundException('故事不存在');
    }

    if (!file) {
      throw new BadRequestException('请上传音频文件');
    }

    const allowedTypes = [
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/x-wav',
      'audio/ogg',
      'audio/flac',
      'audio/aac',
      'audio/m4a',
      'audio/x-m4a',
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException('不支持的音频格式');
    }

    const audioDir = join(this.uploadDir, 'audio');
    if (!existsSync(audioDir)) {
      mkdirSync(audioDir, { recursive: true });
    }

    const fileId = uuidv4();
    const ext = extname(file.originalname);
    const fileName = `${fileId}${ext}`;
    const filePath = join('audio', fileName);
    const fullPath = join(this.uploadDir, filePath);

    const fs = await import('fs');
    fs.writeFileSync(fullPath, file.buffer);

    const duration = await this.estimateDuration(file.buffer, file.mimetype);

    const waveformData = this.generateWaveformData(file.buffer, 200);

    const audio = this.audioRepository.create({
      storyId,
      fileName: file.originalname,
      filePath,
      fileSize: file.size,
      mimeType: file.mimetype,
      duration,
      uploadedById: userId,
      waveformData,
      format: ext.substring(1),
    });

    const savedAudio = await this.audioRepository.save(audio);

    if (!story.duration || story.duration < duration) {
      await this.storyRepository.update(storyId, { duration });
    }

    return savedAudio;
  }

  private async estimateDuration(buffer: Buffer, mimeType: string): Promise<number> {
    try {
      if (mimeType.includes('wav')) {
        const sampleRate = buffer.readUInt32LE(24);
        const byteRate = buffer.readUInt32LE(28);
        if (byteRate > 0) {
          return Math.floor(buffer.length / byteRate);
        }
      }
      return Math.floor(buffer.length / 16000);
    } catch {
      return Math.floor(buffer.length / 16000);
    }
  }

  private generateWaveformData(buffer: Buffer, samples: number): number[] {
    const waveform: number[] = [];
    const step = Math.floor(buffer.length / samples);

    for (let i = 0; i < samples; i++) {
      const start = i * step;
      let sum = 0;
      const sampleSize = Math.min(step, 1000);
      for (let j = 0; j < sampleSize; j++) {
        const idx = start + j;
        if (idx < buffer.length) {
          sum += Math.abs(buffer[idx] - 128);
        }
      }
      waveform.push(Math.round((sum / sampleSize) * 100) / 128);
    }

    return waveform;
  }

  async findByStoryId(storyId: string) {
    return this.audioRepository.find({
      where: { storyId },
      order: { createdAt: 'ASC' },
    });
  }

  async findOne(id: string) {
    const audio = await this.audioRepository.findOne({
      where: { id },
      relations: ['story'],
    });
    if (!audio) {
      throw new NotFoundException('音频不存在');
    }
    return audio;
  }

  async delete(id: string) {
    const audio = await this.audioRepository.findOne({ where: { id } });
    if (!audio) {
      throw new NotFoundException('音频不存在');
    }

    try {
      const fs = await import('fs');
      const fullPath = join(this.uploadDir, audio.filePath);
      if (existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    } catch (err) {
      console.error('删除音频文件失败:', err);
    }

    await this.audioRepository.delete(id);
    return { message: '删除成功' };
  }

  async getWaveform(id: string) {
    const audio = await this.audioRepository.findOne({ where: { id } });
    if (!audio) {
      throw new NotFoundException('音频不存在');
    }
    return {
      id: audio.id,
      waveformData: audio.waveformData,
      duration: audio.duration,
    };
  }

  async updateWaveform(id: string, waveformData: number[]) {
    const audio = await this.audioRepository.findOne({ where: { id } });
    if (!audio) {
      throw new NotFoundException('音频不存在');
    }
    await this.audioRepository.update(id, { waveformData });
    return this.getWaveform(id);
  }
}
