import { GetCommentDto } from '../dto/get-comment.dto';
import { CommentEntity } from '../entities/comment.entitiy';

export function toCommentDto(entity: CommentEntity): GetCommentDto {
  return {
    id: entity.id,
    comment: entity.comment,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
    user: {
      id: entity.user.id,
      username: entity.user.username,
      fullName: entity.user.fullName,
      role: entity.user.role,
      createdAt: entity.user.createdAt,
      profileImageUrl: entity.user.profileImage
        ? entity.user.profileImage.path
        : undefined,
    },
    replies: entity.replies
      ? entity.replies.map((reply) => toCommentDto(reply))
      : [],
  };
}
