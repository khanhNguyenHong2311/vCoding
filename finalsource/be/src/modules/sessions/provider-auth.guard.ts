import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';
import type { Request } from 'express';

export function deriveProviderToken(secretMaterial: string): string {
  return createHmac('sha256', secretMaterial).update('live-stream-provider').digest('hex');
}

@Injectable()
export class ProviderAuthGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request & { providerAuthenticated?: boolean }>();
    const authHeader = request.headers.authorization;
    const rawBearer = typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : '';
    const headerToken = typeof request.headers['x-provider-token'] === 'string'
      ? request.headers['x-provider-token'].trim()
      : '';
    const presented = rawBearer || headerToken;
    if (!presented) {
      throw new UnauthorizedException('Missing provider authentication credentials.');
    }

    const configuredSecret = this.configService.get<string>('PROVIDER_WEBHOOK_SECRET');
    const jwtSecret = this.configService.get<string>('JWT_SECRET');
    const expected = configuredSecret?.trim() || (jwtSecret ? deriveProviderToken(jwtSecret) : '');
    if (!expected) {
      throw new UnauthorizedException('Provider authentication is unavailable.');
    }

    const a = Buffer.from(presented, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new UnauthorizedException('Invalid provider authentication credentials.');
    }

    request.providerAuthenticated = true;
    return true;
  }
}
