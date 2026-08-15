import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// For REST routes only. WebSocket auth is handled separately in
// chat/ws-jwt.guard.ts, since sockets don't carry a normal HTTP Authorization header.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
