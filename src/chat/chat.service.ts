import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './entities/message.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Message)
    private readonly messagesRepository: Repository<Message>,
  ) {}

  async saveMessage(senderId: string, roomId: string, content: string): Promise<Message> {
    const message = this.messagesRepository.create({ senderId, roomId, content });
    return this.messagesRepository.save(message);
  }

  async getRoomHistory(roomId: string, limit = 50): Promise<Message[]> {
    return this.messagesRepository.find({
      where: { roomId },
      order: { createdAt: 'DESC' },
      take: limit,
      relations: ['sender'],
    });
  }
}
