import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { FilesService } from '../files/files.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepo: Repository<UserEntity>,
    private readonly jwtService: JwtService,
    private readonly filesService: FilesService,
  ) {}

  async register(registerDto: RegisterDto, profileImage?: Express.Multer.File) {
    const hashed = await AuthService.hashPassword(registerDto.password);
    if (profileImage) {
      try {
        const file = await this.filesService.createFile(profileImage);
        const user = this.usersRepo.create({
          username: registerDto.username,
          password: hashed,
          fullName: registerDto.fullName,
          profileImage: file,
        });
        await this.usersRepo.save(user);
        return { description: 'User successfully registered' };
      } catch (error) {
        console.error('Error saving user:', error);
        throw new Error('Failed to save user');
      }
    } else {
      const user = this.usersRepo.create({
        username: registerDto.username,
        password: hashed,
        fullName: registerDto.fullName,
      });
      await this.usersRepo.save(user);
      return { description: 'User successfully registered' };
    }
  }

  public static async hashPassword(password: string) {
    return await bcrypt.hash(password, 10);
  }

  async login(username: string, password: string) {
    const user = await this.usersRepo.findOne({
      where: { username },
    });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    let profileImage: string | null = null;

    if (user.profileImage) {
      profileImage = await this.filesService.getFileUrl(user.profileImage.id);
    }

    const payload = {
      sub: user.id,
      username: user.username,
      fullName: user.fullName,
      profileImage: profileImage,
      role: user.role,
    };
    const token = await this.jwtService.signAsync(payload);

    return { access_token: token };
  }

  async getUserByID(id: number) {
    return await this.usersRepo.findOne({
      where: { id },
    });
  }

  async getUserByUsername(username: string) {
    return await this.usersRepo.findOne({
      where: { username },
    });
  }

  async validateUser(payload: { sub: number; username: string }) {
    return this.usersRepo.findOne({ where: { id: payload.sub } });
  }
}
