import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { FilesService } from '../files/files.service';
import { InjectRepository } from '@nestjs/typeorm';
import { BlogEntity } from './entities/blog.entity';
import { Repository } from 'typeorm';
import { CreateBlogDto } from './dto/create-blog.dto';
import { FileEntity } from '../files/entities/file.entity';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { GetBlogDto } from './dto/get-blog.dto';

@Injectable()
export class BlogsService {
  constructor(
    @InjectRepository(BlogEntity)
    private readonly blogRepo: Repository<BlogEntity>,
    private readonly authService: AuthService,
    private readonly filesService: FilesService,
  ) {}

  async findAll(): Promise<GetBlogDto[]> {
    const blogs = await this.blogRepo.find({
      order: { createdAt: 'DESC' },
    });

    const mappedBlogs: any[] = [];
    for (const blog of blogs) {
      mappedBlogs.push(await this.mapBlog(blog));
    }

    return mappedBlogs;
  }

  async findById(id: number): Promise<GetBlogDto> {
    const blog = await this.blogRepo.findOne({ where: { id } });
    if (!blog) throw new NotFoundException('Blog not found');
    return await this.mapBlog(blog);
  }

  // ✏️ Create a blog
  async create(
    createBlogDto: CreateBlogDto,
    userId: number,
    coverImage?: Express.Multer.File,
  ): Promise<GetBlogDto> {
    const user = await this.authService.getUserByID(userId);
    if (!user) throw new NotFoundException('User not found');

    let file: FileEntity | undefined = undefined;
    if (coverImage) {
      file = await this.filesService.createFile(coverImage);
    }

    const newBlog = this.blogRepo.create({
      title: createBlogDto.title,
      description: createBlogDto.description,
      coverImage: file,
      user,
    });

    try {
      const saved = await this.blogRepo.save(newBlog);
      return await this.mapBlog(saved);
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to create blog');
    }
  }

  // ✏️ Update blog
  async update(
    id: number,
    updateBlogDto: UpdateBlogDto,
    userId: number,
    newCoverImage?: Express.Multer.File,
  ): Promise<GetBlogDto> {
    const blog = await this.blogRepo.findOne({
      where: { id },
    });

    if (!blog) throw new NotFoundException('Blog not found');
    if (blog.user.id !== userId)
      throw new ForbiddenException('You are not the owner of this blog');

    // Replace image if uploaded
    if (newCoverImage) {
      if (blog.coverImage) {
        // Delete old image file entity
        const id = blog.coverImage.id;
        blog.coverImage = null;
        await this.blogRepo.save(blog);
        await this.deleteFileSafely(id);
      }
      const file = await this.filesService.createFile(newCoverImage);
      blog.coverImage = file;
    }

    // Update fields
    blog.title = updateBlogDto.title ?? blog.title;
    blog.description = updateBlogDto.description ?? blog.description;
    blog.updatedAt = new Date();

    try {
      const updated = await this.blogRepo.save(blog);
      return await this.mapBlog(updated);
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to update blog');
    }
  }

  async delete(id: number, userId: number): Promise<{ message: string }> {
    const blog = await this.blogRepo.findOne({
      where: { id },
    });
    console.log(blog);

    if (!blog) throw new NotFoundException('Blog not found');
    if (blog.user.id !== userId)
      throw new ForbiddenException('You are not the owner of this blog');

    console.log(blog.coverImage);
    try {
      await this.blogRepo.remove(blog);
      if (blog.coverImage) {
        await this.deleteFileSafely(blog.coverImage.id);
      }
      return { message: 'Blog deleted successfully' };
    } catch (err) {
      console.error(err);
      throw new InternalServerErrorException('Failed to delete blog');
    }
  }

  private async deleteFileSafely(fileId: number) {
    try {
      console.log(fileId);
      const file = await this.filesService.getFileById(fileId);
      if (file) {
        await this.filesService.deleteFile(fileId);
      }
    } catch (err) {
      console.warn('Error deleting file entity:', err.message);
    }
  }

  private async mapBlog(blog: BlogEntity) {
    const mappedBlog: GetBlogDto = {
      id: blog.id,
      title: blog.title,
      description: blog.description,
      createdAt: blog.createdAt,
      updatedAt: blog.updatedAt,
      user: null,
      comments: blog.comments,
    };

    // cover image URL
    if (blog.coverImage) {
      mappedBlog.coverImageUrl = await this.filesService.getFileUrl(
        blog.coverImage.id,
      );
    }

    // user with profile image URL
    if (blog.user) {
      let profileImageUrl: string | null = null;
      if (blog.user.profileImage) {
        profileImageUrl = await this.filesService.getFileUrl(
          blog.user.profileImage.id,
        );
      }

      mappedBlog.user = {
        id: blog.user.id,
        username: blog.user.username,
        fullName: blog.user.fullName,
        role: blog.user.role,
        createdAt: blog.user.createdAt,
        profileImageUrl: profileImageUrl ?? undefined,
      };
    }

    return mappedBlog;
  }
}
