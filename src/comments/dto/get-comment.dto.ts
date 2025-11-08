import { ApiProperty } from '@nestjs/swagger';
import { UserDto } from '../../auth/dto/user.dto';

export class GetCommentDto {
  @ApiProperty({ description: 'Unique identifier of the comment', example: 1 })
  id: number;

  @ApiProperty({
    description: 'The text content of the comment',
    example: 'This article was really helpful!',
  })
  comment: string;

  @ApiProperty({ description: 'Date when the comment was created' })
  createdAt: Date;

  @ApiProperty({
    description: 'Date when the comment was last updated',
    required: false,
    nullable: true,
  })
  updatedAt?: Date;

  @ApiProperty({
    description: 'The user who wrote the comment',
    type: () => UserDto,
  })
  user: UserDto;

  @ApiProperty({
    description: 'Replies to this comment (nested comments)',
    type: () => [GetCommentDto],
    required: false,
  })
  replies?: GetCommentDto[];
}
