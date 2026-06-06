import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Story } from './story.entity';
import { Tag } from './tag.entity';
import { User } from './user.entity';

@Entity('story_tags')
export class StoryTag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Story, story => story.storyTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'story_id' })
  story: Story;

  @Column({ name: 'story_id', insert: false, update: false })
  storyId: string;

  @ManyToOne(() => Tag, tag => tag.storyTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tag_id' })
  tag: Tag;

  @Column({ name: 'tag_id', insert: false, update: false })
  tagId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'tagged_by' })
  taggedBy: User;

  @Column({ name: 'tagged_by', nullable: true, insert: false, update: false })
  taggedById: string;

  @CreateDateColumn({ name: 'tagged_at' })
  taggedAt: Date;
}
