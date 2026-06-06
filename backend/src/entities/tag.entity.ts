import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { TagCategory } from './tag-category.entity';
import { StoryTag } from './story-tag.entity';

@Entity('tags')
export class Tag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => TagCategory, category => category.tags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'category_id' })
  category: TagCategory;

  @Column({ name: 'category_id', insert: false, update: false })
  categoryId: string;

  @ManyToOne(() => Tag, tag => tag.children, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parent: Tag;

  @Column({ name: 'parent_id', nullable: true, insert: false, update: false })
  parentId: string;

  @Column({ length: 100 })
  name: string;

  @Column({ name: 'name_en', length: 100, nullable: true })
  nameEn: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Tag, tag => tag.parent)
  children: Tag[];

  @OneToMany(() => StoryTag, storyTag => storyTag.tag)
  storyTags: StoryTag[];
}
