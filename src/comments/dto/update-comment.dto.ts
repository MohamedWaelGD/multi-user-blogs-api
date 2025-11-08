import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateCommentDto {
  @ApiProperty({
    description: 'Updated comment text',
    example: 'Edited my previous comment for clarity',
    required: false,
  })
  @IsString()
  @IsOptional()
  comment?: string;
}
