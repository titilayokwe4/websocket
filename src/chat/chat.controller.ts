import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('chat')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('rooms/:roomId/messages')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get()
  getHistory(@Param('roomId') roomId: string) {
    return this.chatService.getRoomHistory(roomId);
  }
}
