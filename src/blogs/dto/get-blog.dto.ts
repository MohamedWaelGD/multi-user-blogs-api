import { UserDto } from '../../auth/dto/user.dto';
import { GetCommentDto } from '../../comments/dto/get-comment.dto';

export class GetBlogDto {
  id: number;
  title: string;
  description: string;
  coverImageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  user: UserDto | null;
  comments: GetCommentDto[];
}
