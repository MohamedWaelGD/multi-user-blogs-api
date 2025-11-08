import { Module } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CommentsController } from './comments.controller';
import { AuthModule } from '../auth/auth.module';
import { BlogsModule } from '../blogs/blogs.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentEntity } from './entities/comment.entitiy';

@Module({
  imports: [TypeOrmModule.forFeature([CommentEntity]), AuthModule, BlogsModule],
  providers: [CommentsService],
  controllers: [CommentsController],
})
export class CommentsModule {}
