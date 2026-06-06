import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Story } from './story.entity';
import { User } from './user.entity';
import { StoryTranscript } from './story-transcript.entity';

@Entity('audio_metadata')
export class AudioMetadata {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Story, story => story.audioFiles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'story_id' })
  story: Story;

  @Column({ name: 'story_id', insert: false, update: false })
  storyId: string;

  @Column({ name: 'file_name', length: 255 })
  fileName: string;

  @Column({ name: 'file_path', length: 500 })
  filePath: string;

  @Column({ name: 'file_size', type: 'bigint' })
  fileSize: number;

  @Column({ name: 'mime_type', length: 100 })
  mimeType: string;

  @Column()
  duration: number;

  @Column({ name: 'sample_rate', nullable: true })
  sampleRate: number;

  @Column({ name: 'bit_rate', nullable: true })
  bitRate: number;

  @Column({ nullable: true })
  channels: number;

  @Column({ length: 50, nullable: true })
  format: string;

  @Column({ name: 'waveform_data', type: 'jsonb', nullable: true })
  waveformData: any;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'uploaded_by' })
  uploadedBy: User;

  @Column({ name: 'uploaded_by', nullable: true, insert: false, update: false })
  uploadedById: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => StoryTranscript, transcript => transcript.audio)
  transcripts: StoryTranscript[];
}
