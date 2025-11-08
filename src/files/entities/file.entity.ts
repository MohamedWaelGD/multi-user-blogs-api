// src/files/file.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { UserEntity } from '../../auth/entities/user.entity';
import { BlogEntity } from '../../blogs/entities/blog.entity';

@Entity('files')
export class FileEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  filename: string;

  @Column()
  originalName: string;

  @Column()
  path: string;

  @Column()
  mimetype: string;

  @Column()
  size: number;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => UserEntity, (user) => user.profileImage)
  users: UserEntity[];

  @OneToMany(() => BlogEntity, (blog) => blog.coverImage)
  blogs: BlogEntity[];
}
