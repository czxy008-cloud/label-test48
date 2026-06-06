import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Story } from './story.entity';
import { Tag } from './tag.entity';
import { User } from './user.entity';

@Entity('story_tags')
export class StoryTag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'story_id' })
  storyId: string;

  @ManyToOne(() => Story, story => story.storyTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'story_id' })
  story: Story;

  @Column({ name: 'tag_id' })
  tagId: string;

  @ManyToOne(() => Tag, tag => tag.storyTags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tag_id' })
  tag: Tag;

  @Column({ name: 'tagged_by', nullable: true })
  taggedById: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'tagged_by' })
  taggedBy: User;

  @CreateDateColumn({ name: 'tagged_at' })
  taggedAt: Date;
}
