import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'mohamed', description: 'Username' })
  @IsString()
  @IsNotEmpty()
  username: string;
  @ApiProperty({ example: '******', description: 'Password' })
  @IsString()
  @IsNotEmpty()
  password: string;
}