import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { FileEntity } from '../../files/entities/file.entity';
import { Role } from '../enums/role.enum';
import { BlogEntity } from '../../blogs/entities/blog.entity';
import { CommentEntity } from '../../comments/entities/comment.entitiy';

@Entity()
export class UserEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column()
  fullName: string;

  @Column()
  password: string;

  @Column({ default: Role.User })
  role: Role;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => FileEntity, (file) => file.users, {
    nullable: true,
    eager: true,
  })
  profileImage: FileEntity;

  @OneToMany(() => BlogEntity, (blog) => blog.user)
  blogs: BlogEntity[];

  @OneToMany(() => CommentEntity, (comment) => comment.user)
  comments: CommentEntity[];
}
