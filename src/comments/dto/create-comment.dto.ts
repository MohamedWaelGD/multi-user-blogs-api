import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({
    description: 'The text content of the comment',
    example: 'This is an awesome post!',
  })
  @IsString()
  @IsNotEmpty()
  comment: string;

  @ApiProperty({
    description: 'The ID of the blog this comment belongs to',
    example: 12,
  })
  @IsInt()
  blogId: number;

  @ApiProperty({
    description: 'The ID of the parent comment (if this is a reply)',
    example: 5,
    required: false,
    nullable: true,
  })
  @IsInt()
  @IsOptional()
  parentId?: number;
}
