import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

export type RequestIdentity = {
  principalId: string;
  userId: string;
  sessionId: string;
};

type JwtPayload = {
  principalId?: unknown;
  sub?: unknown;
  userId?: unknown;
  sessionId?: unknown;
};

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: RequestIdentity }>();
    const authHeader = request.headers.authorization;
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing Bearer session access token.');
    }
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new UnauthorizedException('Missing Bearer session access token.');
    }

    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret) {
      throw new UnauthorizedException('Session authentication is unavailable.');
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, { secret });
      const principalId =
        typeof payload.principalId === 'string' && payload.principalId.trim()
          ? payload.principalId.trim()
          : typeof payload.sub === 'string' && payload.sub.trim()
            ? payload.sub.trim()
            : '';
      const userId = typeof payload.userId === 'string' ? payload.userId.trim() : '';
      const sessionId = typeof payload.sessionId === 'string' ? payload.sessionId.trim() : '';
      if (!principalId || !userId || !sessionId) {
        throw new UnauthorizedException('Invalid session access token claims.');
      }
      request.user = { principalId, userId, sessionId };
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Invalid or expired session access token.');
    }
  }
}
