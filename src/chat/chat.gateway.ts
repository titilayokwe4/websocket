import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { UseGuards, ValidationPipe } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { WsJwtGuard } from '../auth/guards/ws-jwt.guard';
import { ChatService } from './chat.service';
import { RoomsService } from '../rooms/rooms.service';
import { SendMessageDto } from './dto/send-message.dto';
import { JoinRoomDto } from '../rooms/dto/join-room.dto';

type AuthedSocket = Socket & { user: { userId: string; email: string } };

@WebSocketGateway({ cors: { origin: '*' } })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly chatService: ChatService,
    private readonly roomsService: RoomsService,
  ) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody(new ValidationPipe({ whitelist: true, transform: true })) dto: JoinRoomDto,
  ) {
    // Confirm the room actually exists before letting anyone join it
    const room = await this.roomsService.findOne(dto.roomId);

    client.join(room.id);

    // Send recent history only to the person who just joined
    const history = await this.chatService.getRoomHistory(room.id);
    client.emit('roomHistory', history.reverse());

    // Let everyone else in the room know someone joined
    client.to(room.id).emit('userJoined', { userId: client.user.userId, roomId: room.id });

    return { event: 'joinedRoom', roomId: room.id };
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody(new ValidationPipe({ whitelist: true, transform: true })) dto: JoinRoomDto,
  ) {
    client.leave(dto.roomId);
    client.to(dto.roomId).emit('userLeft', { userId: client.user.userId, roomId: dto.roomId });
    return { event: 'leftRoom', roomId: dto.roomId };
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody(new ValidationPipe({ whitelist: true, transform: true })) dto: SendMessageDto,
  ) {
    const message = await this.chatService.saveMessage(
      client.user.userId,
      dto.roomId,
      dto.content,
    );

    // Broadcast to everyone in the room, including the sender, so every
    // client renders from the same persisted message object
    this.server.to(dto.roomId).emit('newMessage', {
      id: message.id,
      content: message.content,
      senderId: message.senderId,
      roomId: message.roomId,
      createdAt: message.createdAt,
    });

    return { event: 'messageSent', messageId: message.id };
  }
}
