import { Role } from '../enums/role.enum';

export class UserDto {
  id: number;
  username: string;
  fullName: string;
  role: Role;
  createdAt: Date;
  profileImageUrl?: string;
}
