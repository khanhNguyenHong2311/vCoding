import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ProviderAuthGuard } from './provider-auth.guard';
import { SessionAuthGuard } from './session-auth.guard';
import { SessionsController } from './sessions.controller';
import { SessionsService } from './sessions.service';

@Module({
  imports: [JwtModule.register({})],
  controllers: [SessionsController],
  providers: [SessionsService, SessionAuthGuard, ProviderAuthGuard],
})
export class SessionsModule {}
