import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateBlogDto {
  @ApiProperty({
    description: 'Title of the blog post',
    example: 'My First Blog Post',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Description or content of the blog post',
    example: 'This is an introduction to my first blog post...',
  })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'The cover image file (optional)',
    required: false,
  })
  @IsOptional()
  coverImage?: number;
}
