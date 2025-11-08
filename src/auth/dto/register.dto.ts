import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class RegisterDto {
  @ApiProperty({
    example: 'mohamed',
    description: 'Username will login with',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({
    example: '******',
    description: 'Password will login with',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  password: string;

  @ApiProperty({
    example: 'mohamed wael',
    description: 'User full name',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Profile image file',
    required: false,
  })
  @IsOptional()
  profileImage?: any; // This is just for Swagger documentation
}
