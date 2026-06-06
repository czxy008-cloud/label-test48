import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Story } from './story.entity';
import { AudioMetadata } from './audio-metadata.entity';
import { User } from './user.entity';

@Entity('story_transcripts')
export class StoryTranscript {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Story, story => story.transcripts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'story_id' })
  story: Story;

  @Column({ name: 'story_id', insert: false, update: false })
  storyId: string;

  @ManyToOne(() => AudioMetadata, audio => audio.transcripts, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'audio_id' })
  audio: AudioMetadata;

  @Column({ name: 'audio_id', nullable: true, insert: false, update: false })
  audioId: string;

  @Column({ name: 'start_time', type: 'decimal', precision: 10, scale: 3 })
  startTime: number;

  @Column({ name: 'end_time', type: 'decimal', precision: 10, scale: 3 })
  endTime: number;

  @Column({ type: 'text' })
  text: string;

  @Column({ name: 'speaker_label', length: 50, nullable: true })
  speakerLabel: string;

  @Column({ type: 'decimal', precision: 5, scale: 4, nullable: true })
  confidence: number;

  @Column({ name: 'is_verified', default: false })
  isVerified: boolean;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'verified_by' })
  verifiedBy: User;

  @Column({ name: 'verified_by', nullable: true, insert: false, update: false })
  verifiedById: string;

  @Column({ name: 'verified_at', nullable: true })
  verifiedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
