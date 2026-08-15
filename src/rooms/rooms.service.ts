import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from './entities/room.entity';
import { CreateRoomDto } from './dto/create-room.dto';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private readonly roomsRepository: Repository<Room>,
  ) {}

  async create(createdById: string, dto: CreateRoomDto): Promise<Room> {
    const existing = await this.roomsRepository.findOne({ where: { name: dto.name } });
    if (existing) {
      throw new ConflictException('A room with this name already exists');
    }
    const room = this.roomsRepository.create({ ...dto, createdById });
    return this.roomsRepository.save(room);
  }

  async findAll(): Promise<Room[]> {
    return this.roomsRepository.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Room> {
    const room = await this.roomsRepository.findOne({ where: { id } });
    if (!room) {
      throw new NotFoundException('Room not found');
    }
    return room;
  }

  async findByName(name: string): Promise<Room | null> {
    return this.roomsRepository.findOne({ where: { name } });
  }
}
