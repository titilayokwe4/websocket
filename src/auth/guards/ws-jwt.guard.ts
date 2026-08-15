import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Socket } from 'socket.io';

// Sockets don't carry a normal HTTP Authorization header, so this guard
// pulls the token from the handshake auth payload the client sends when
// connecting, e.g.: io(url, { auth: { token: 'Bearer <jwt>' } })
@Injectable()
export class WsJwtGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const client: Socket = context.switchToWs().getClient();
    const token = this.extractToken(client);

    if (!token) {
      throw new UnauthorizedException('Missing token');
    }

    try {
      const payload = this.jwtService.verify(token);
      // Stash the decoded user on the socket so gateway handlers can read it
      (client as Socket & { user: { userId: string; email: string } }).user = {
        userId: payload.sub,
        email: payload.email,
      };
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  private extractToken(client: Socket): string | null {
    const raw = client.handshake.auth?.token || client.handshake.headers?.authorization;
    if (!raw) return null;
    return raw.startsWith('Bearer ') ? raw.slice(7) : raw;
  }
}
