// src/files/files.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FileEntity } from './entities/file.entity';

@Injectable()
export class FilesService {
  constructor(
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
  ) {}

  async createFile(file: Express.Multer.File): Promise<FileEntity> {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const fileRecord = this.fileRepository.create({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      mimetype: file.mimetype,
      size: file.size,
    });

    return await this.fileRepository.save(fileRecord);
  }

  async deleteFile(fileId: number): Promise<void> {
    const file = await this.getFileById(fileId);
    await this.fileRepository.remove(file);
  }

  async getFileById(id: number): Promise<FileEntity> {
    const file = await this.fileRepository.findOne({ where: { id } });
    if (!file) {
      throw new BadRequestException('File not found');
    }
    return file;
  }

  async getFileUrl(fileId: number): Promise<string> {
    const file = await this.getFileById(fileId);
    return `${process.env.BASE_URL || 'http://localhost:3000'}/files/${file.filename}`;
  }
}
