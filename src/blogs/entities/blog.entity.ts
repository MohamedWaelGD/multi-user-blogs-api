import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { FileEntity } from '../../files/entities/file.entity';
import { UserEntity } from '../../auth/entities/user.entity';
import { CommentEntity } from '../../comments/entities/comment.entitiy';

@Entity()
export class BlogEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  description: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ nullable: true })
  updatedAt: Date;

  @ManyToOne(() => FileEntity, (file) => file.blogs, {
    nullable: true,
    eager: true,
  })
  coverImage: FileEntity | null;

  @ManyToOne(() => UserEntity, (user) => user.blogs, {
    eager: true,
  })
  user: UserEntity;

  @OneToMany(() => CommentEntity, (comments) => comments.blog, {
    eager: true,
  })
  comments: CommentEntity[];
}
