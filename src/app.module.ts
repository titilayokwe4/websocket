import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { RoomsModule } from './rooms/rooms.module';
import { ChatModule } from './chat/chat.module';
import { User } from './users/entities/user.entity';
import { Room } from './rooms/entities/room.entity';
import { Message } from './chat/entities/message.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dbType = config.get<string>('DB_TYPE', 'sqlite');

        if (dbType === 'postgres') {
          return {
            type: 'postgres' as const,
            host: config.get<string>('DB_HOST'),
            port: config.get<number>('DB_PORT'),
            username: config.get<string>('DB_USERNAME'),
            password: config.get<string>('DB_PASSWORD'),
            database: config.get<string>('DB_NAME'),
            entities: [User, Room, Message],
            synchronize: true,
          };
        }

        return {
          type: 'sqlite' as const,
          database: config.get<string>('DB_SQLITE_PATH', 'chat-db.sqlite'),
          entities: [User, Room, Message],
          synchronize: true,
        };
      },
    }),
    UsersModule,
    AuthModule,
    RoomsModule,
    ChatModule,
  ],
})
export class AppModule {}
