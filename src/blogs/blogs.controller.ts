import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { BlogsService } from './blogs.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { AuthGuard } from '../auth/guards/auth.guard';
import { multerConfig } from '../config/multer.config';

@Controller('api/blogs')
@ApiBearerAuth()
export class BlogsController {
  constructor(private readonly blogService: BlogsService) {}

  @Get()
  async getAll() {
    return await this.blogService.findAll();
  }

  @Get(':id')
  async getById(@Param('id', ParseIntPipe) id: number) {
    return await this.blogService.findById(id);
  }

  @UseGuards(AuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('coverImage', multerConfig))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateBlogDto })
  async create(
    @Body() createBlogDto: CreateBlogDto,
    @UploadedFile() coverImage: Express.Multer.File,
    @Req() req,
  ) {
    const userId = req.user.userId;
    return await this.blogService.create(createBlogDto, userId, coverImage);
  }

  @UseGuards(AuthGuard)
  @Put(':id')
  @UseInterceptors(FileInterceptor('coverImage', multerConfig))
  @ApiConsumes('multipart/form-data')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Req() req,
    @Body() updateBlogDto: UpdateBlogDto,
    @UploadedFile() coverImage?: Express.Multer.File,
  ) {
    const userId = req.user.userId;
    return await this.blogService.update(id, updateBlogDto, userId, coverImage);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number, @Req() req) {
    const userId = req.user.userId;
    return await this.blogService.delete(id, userId);
  }
}
