import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StoryTranscript } from '../entities/story-transcript.entity';
import { AudioMetadata } from '../entities/audio-metadata.entity';

export interface TranscriptSegment {
  startTime: number;
  endTime: number;
  text: string;
  speakerLabel?: string;
}

@Injectable()
export class AlignmentService {
  constructor(
    @InjectRepository(StoryTranscript)
    private transcriptRepository: Repository<StoryTranscript>,
    @InjectRepository(AudioMetadata)
    private audioRepository: Repository<AudioMetadata>,
  ) {}

  parseSRT(content: string): TranscriptSegment[] {
    const segments: TranscriptSegment[] = [];
    const blocks = content.trim().split(/\n\s*\n/);

    for (const block of blocks) {
      const lines = block.trim().split('\n');
      if (lines.length >= 3) {
        const timeLine = lines[1];
        const timeMatch = timeLine.match(
          /(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/,
        );

        if (timeMatch) {
          const startTime =
            parseInt(timeMatch[1]) * 3600 +
            parseInt(timeMatch[2]) * 60 +
            parseInt(timeMatch[3]) +
            parseInt(timeMatch[4]) / 1000;

          const endTime =
            parseInt(timeMatch[5]) * 3600 +
            parseInt(timeMatch[6]) * 60 +
            parseInt(timeMatch[7]) +
            parseInt(timeMatch[8]) / 1000;

          const text = lines.slice(2).join('\n').trim();

          segments.push({
            startTime: Math.round(startTime * 1000) / 1000,
            endTime: Math.round(endTime * 1000) / 1000,
            text,
          });
        }
      }
    }

    return segments;
  }

  parseVTT(content: string): TranscriptSegment[] {
    const segments: TranscriptSegment[] = [];
    const lines = content.trim().split('\n');
    let i = 0;

    if (lines[i].startsWith('WEBVTT')) {
      i++;
    }

    while (i < lines.length) {
      const line = lines[i].trim();

      if (line === '') {
        i++;
        continue;
      }

      const timeMatch = line.match(
        /(\d{2}):(\d{2}):(\d{2})\.(\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})\.(\d{3})/,
      ) || line.match(
        /(\d{2}):(\d{2})\.(\d{3})\s*-->\s*(\d{2}):(\d{2})\.(\d{3})/,
      );

      if (timeMatch) {
        let startTime: number, endTime: number;

        if (timeMatch.length === 9) {
          startTime =
            parseInt(timeMatch[1]) * 3600 +
            parseInt(timeMatch[2]) * 60 +
            parseInt(timeMatch[3]) +
            parseInt(timeMatch[4]) / 1000;
          endTime =
            parseInt(timeMatch[5]) * 3600 +
            parseInt(timeMatch[6]) * 60 +
            parseInt(timeMatch[7]) +
            parseInt(timeMatch[8]) / 1000;
        } else {
          startTime =
            parseInt(timeMatch[1]) * 60 +
            parseInt(timeMatch[2]) +
            parseInt(timeMatch[3]) / 1000;
          endTime =
            parseInt(timeMatch[4]) * 60 +
            parseInt(timeMatch[5]) +
            parseInt(timeMatch[6]) / 1000;
        }

        i++;
        let text = '';
        while (i < lines.length && lines[i].trim() !== '') {
          text += (text ? '\n' : '') + lines[i].trim();
          i++;
        }

        if (text) {
          segments.push({
            startTime: Math.round(startTime * 1000) / 1000,
            endTime: Math.round(endTime * 1000) / 1000,
            text,
          });
        }
      } else {
        i++;
      }
    }

    return segments;
  }

  simpleAutoAlign(text: string, duration: number): TranscriptSegment[] {
    const sentences = text
      .split(/[。！？.!?\n]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    if (sentences.length === 0) {
      return [];
    }

    const totalChars = sentences.reduce((sum, s) => sum + s.length, 0);
    const avgCharDuration = duration / totalChars;

    const segments: TranscriptSegment[] = [];
    let currentTime = 0;

    for (const sentence of sentences) {
      const sentenceDuration = sentence.length * avgCharDuration;
      const startTime = currentTime;
      const endTime = Math.min(currentTime + sentenceDuration, duration);

      segments.push({
        startTime: Math.round(startTime * 1000) / 1000,
        endTime: Math.round(endTime * 1000) / 1000,
        text: sentence,
      });

      currentTime = endTime;
    }

    return segments;
  }

  async importTranscript(
    storyId: string,
    audioId: string,
    content: string,
    format: 'srt' | 'vtt' | 'text',
    userId: string,
  ): Promise<StoryTranscript[]> {
    const audio = await this.audioRepository.findOne({ where: { id: audioId } });
    if (!audio) {
      throw new BadRequestException('音频不存在');
    }

    let segments: TranscriptSegment[];

    switch (format) {
      case 'srt':
        segments = this.parseSRT(content);
        break;
      case 'vtt':
        segments = this.parseVTT(content);
        break;
      case 'text':
        segments = this.simpleAutoAlign(content, audio.duration);
        break;
      default:
        throw new BadRequestException('不支持的格式');
    }

    if (segments.length === 0) {
      throw new BadRequestException('未能解析出有效内容');
    }

    await this.transcriptRepository.delete({ storyId });

    const transcripts = segments.map(seg => ({
      storyId,
      audioId,
      startTime: seg.startTime,
      endTime: seg.endTime,
      text: seg.text,
      speakerLabel: seg.speakerLabel,
      verifiedById: userId,
      isVerified: true,
    }));

    return this.transcriptRepository.save(transcripts as any);
  }

  async exportTranscript(storyId: string, format: 'srt' | 'vtt' | 'text'): Promise<string> {
    const transcripts = await this.transcriptRepository.find({
      where: { storyId },
      order: { startTime: 'ASC' },
    });

    if (transcripts.length === 0) {
      return '';
    }

    switch (format) {
      case 'srt':
        return this.exportSRT(transcripts);
      case 'vtt':
        return this.exportVTT(transcripts);
      case 'text':
        return transcripts.map(t => t.text).join('\n');
      default:
        throw new BadRequestException('不支持的格式');
    }
  }

  private exportSRT(transcripts: StoryTranscript[]): string {
    return transcripts
      .map((t, i) => {
        const formatTime = (seconds: number) => {
          const h = Math.floor(seconds / 3600);
          const m = Math.floor((seconds % 3600) / 60);
          const s = Math.floor(seconds % 60);
          const ms = Math.round((seconds % 1) * 1000);
          return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
        };

        return `${i + 1}\n${formatTime(t.startTime)} --> ${formatTime(t.endTime)}\n${t.text}\n`;
      })
      .join('\n');
  }

  private exportVTT(transcripts: StoryTranscript[]): string {
    const body = transcripts
      .map(t => {
        const formatTime = (seconds: number) => {
          const h = Math.floor(seconds / 3600);
          const m = Math.floor((seconds % 3600) / 60);
          const s = Math.floor(seconds % 60);
          const ms = Math.round((seconds % 1) * 1000);
          return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
        };

        return `${formatTime(t.startTime)} --> ${formatTime(t.endTime)}\n${t.text}\n`;
      })
      .join('\n');

    return `WEBVTT\n\n${body}`;
  }
}
