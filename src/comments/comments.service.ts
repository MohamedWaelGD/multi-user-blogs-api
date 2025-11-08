import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { CommentEntity } from './entities/comment.entitiy';
import { AuthService } from '../auth/auth.service';
import { BlogsService } from '../blogs/blogs.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { GetCommentDto } from './dto/get-comment.dto';
import { toCommentDto } from './mappers/comment.mapper';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(CommentEntity)
    private readonly commentRepo: Repository<CommentEntity>,
    private readonly authService: AuthService,
    private readonly blogsService: BlogsService,
  ) {}

  async findAllByBlog(blogId: number): Promise<GetCommentDto[]> {
    const comments = await this.commentRepo.find({
      where: { blog: { id: blogId }, parent: IsNull() },
      order: { createdAt: 'DESC' },
    });

    return comments.map((comment) => toCommentDto(comment));
  }

  async findById(id: number): Promise<GetCommentDto> {
    const comment = await this.commentRepo.findOne({
      where: { id },
      relations: ['user', 'replies', 'replies.user', 'replies.replies'],
    });

    if (!comment) throw new NotFoundException('Comment not found');
    return toCommentDto(comment);
  }

  async create(
    createCommentDto: CreateCommentDto,
    userId: number,
  ): Promise<GetCommentDto> {
    const user = await this.authService.getUserByID(userId);
    if (!user) throw new NotFoundException('User not found');

    const blog = await this.blogsService.findById(createCommentDto.blogId);
    if (!blog) throw new NotFoundException('Blog not found');

    let parent: CommentEntity | undefined = undefined;
    if (createCommentDto.parentId) {
      parent =
        (await this.commentRepo.findOne({
          where: { id: createCommentDto.parentId },
        })) ?? undefined;
      if (!parent) throw new NotFoundException('Parent comment not found');
    }

    const newComment = this.commentRepo.create({
      comment: createCommentDto.comment,
      user,
      blog,
      parent,
    });

    try {
      const saved = await this.commentRepo.save(newComment);
      return toCommentDto(
        (await this.commentRepo.findOne({
          where: { id: saved.id },
          relations: ['user', 'replies', 'replies.user'],
        }))!,
      );
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to create comment');
    }
  }

  async update(
    id: number,
    updateCommentDto: UpdateCommentDto,
    userId: number,
  ): Promise<GetCommentDto> {
    const comment = await this.commentRepo.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!comment) throw new NotFoundException('Comment not found');

    if (comment.user.id !== userId)
      throw new ForbiddenException('You are not the owner of this comment');

    comment.comment = updateCommentDto.comment ?? comment.comment;
    comment.updatedAt = new Date();

    try {
      const updated = await this.commentRepo.save(comment);
      return toCommentDto(updated);
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to update comment');
    }
  }

  async delete(id: number, userId: number): Promise<{ message: string }> {
    const comment = await this.commentRepo.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!comment) throw new NotFoundException('Comment not found');

    if (comment.user.id !== userId)
      throw new ForbiddenException('You are not the owner of this comment');

    try {
      await this.commentRepo.remove(comment);
      return { message: 'Comment deleted successfully' };
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to delete comment');
    }
  }
}
