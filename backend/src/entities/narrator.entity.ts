import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from './user.entity';
import { Story } from './story.entity';

@Entity('narrators')
export class Narrator {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 10, nullable: true })
  gender: string;

  @Column({ name: 'birth_year', nullable: true })
  birthYear: number;

  @Column({ name: 'birth_place', length: 200, nullable: true })
  birthPlace: string;

  @Column({ length: 50, nullable: true })
  ethnicity: string;

  @Column({ length: 100, nullable: true })
  occupation: string;

  @Column({ length: 100, nullable: true })
  dialect: string;

  @Column({ type: 'text', nullable: true })
  biography: string;

  @Column({ name: 'portrait_url', length: 255, nullable: true })
  portraitUrl: string;

  @Column({ name: 'contact_info', type: 'text', nullable: true })
  contactInfo: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'recorded_by' })
  recordedBy: User;

  @Column({ name: 'recorded_by', nullable: true, insert: false, update: false })
  recordedById: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Story, story => story.narrator)
  stories: Story[];
}
