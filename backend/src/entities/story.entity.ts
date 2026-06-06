import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Narrator } from './narrator.entity';
import { User } from './user.entity';
import { AudioMetadata } from './audio-metadata.entity';
import { StoryTranscript } from './story-transcript.entity';
import { StoryTag } from './story-tag.entity';

@Entity('stories')
export class Story {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  title: string;

  @Column({ name: 'original_title', length: 200, nullable: true })
  originalTitle: string;

  @Column({ type: 'text', nullable: true })
  summary: string;

  @ManyToOne(() => Narrator, narrator => narrator.stories, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'narrator_id' })
  narrator: Narrator;

  @Column({ name: 'narrator_id', nullable: true, insert: false, update: false })
  narratorId: string;

  @ManyToOne(() => User, user => user.collectedStories, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'collector_id' })
  collector: User;

  @Column({ name: 'collector_id', nullable: true, insert: false, update: false })
  collectorId: string;

  @Column({ name: 'collection_date', type: 'date', nullable: true })
  collectionDate: string;

  @Column({ name: 'collection_place', length: 200, nullable: true })
  collectionPlace: string;

  @Column({ length: 50, nullable: true })
  language: string;

  @Column({ nullable: true })
  duration: number;

  @Column({ length: 20, default: 'draft' })
  status: string;

  @Column({ name: 'is_public', default: true })
  isPublic: boolean;

  @Column({ name: 'view_count', default: 0 })
  viewCount: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => AudioMetadata, audio => audio.story)
  audioFiles: AudioMetadata[];

  @OneToMany(() => StoryTranscript, transcript => transcript.story)
  transcripts: StoryTranscript[];

  @OneToMany(() => StoryTag, storyTag => storyTag.story)
  storyTags: StoryTag[];
}
