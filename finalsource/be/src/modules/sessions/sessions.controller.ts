import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Patch,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { JoinSessionDto } from './dto/join-session.dto';
import { ListParticipantsDto } from './dto/list-participants.dto';
import { LiveStreamCommandDto } from './dto/live-stream-command.dto';
import { ProviderCompletionDto } from './dto/provider-completion.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { ProviderAuthGuard } from './provider-auth.guard';
import { SessionAuthGuard, type RequestIdentity } from './session-auth.guard';
import { SessionsService } from './sessions.service';

@Controller('api/v1/sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post('bootstrap')
  async bootstrap(
    @Body() body?: { kind?: 'VIDEO_CONFERENCE' | 'LIVE_STREAM'; asRole?: 'HOST' | 'PARTICIPANT'; status?: 'LOBBY' | 'ENDED' },
  ) {
    return this.sessionsService.bootstrapDemoSession(body);
  }

  @Post(':sessionId/participants')
  @UseGuards(SessionAuthGuard)
  async join(
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Body() dto: JoinSessionDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @Req() request: Request & { user: RequestIdentity },
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.sessionsService.join(sessionId, dto, idempotencyKey, request.user);
    response.status(result.statusCode);
    return result.body;
  }

  @Get(':sessionId/state')
  @UseGuards(SessionAuthGuard)
  async getState(
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Query('reactionCursor') reactionCursor: string | undefined,
    @Req() request: Request & { user: RequestIdentity },
  ) {
    return this.sessionsService.getState(sessionId, request.user, reactionCursor);
  }

  @Patch(':sessionId/participants/:participantId/preferences')
  @UseGuards(SessionAuthGuard)
  async updatePreferences(
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Param('participantId', new ParseUUIDPipe()) participantId: string,
    @Body() dto: UpdatePreferencesDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @Req() request: Request & { user: RequestIdentity },
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.sessionsService.updatePreferences(
      sessionId,
      participantId,
      dto,
      idempotencyKey,
      request.user,
    );
    response.status(result.statusCode);
    return result.body;
  }

  @Post(':sessionId/live-stream/commands')
  @UseGuards(SessionAuthGuard)
  async controlLiveStream(
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Body() dto: LiveStreamCommandDto,
    @Headers('idempotency-key') idempotencyKey: string,
    @Req() request: Request & { user: RequestIdentity },
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.sessionsService.controlLiveStream(
      sessionId,
      dto,
      idempotencyKey,
      request.user,
    );
    response.status(result.statusCode);
    return result.body;
  }

  @Post(':sessionId/live-stream/provider-completions')
  @HttpCode(200)
  @UseGuards(ProviderAuthGuard)
  async completeLiveStream(
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Body() dto: ProviderCompletionDto,
    @Req() request: Request & { providerAuthenticated?: boolean },
  ) {
    return this.sessionsService.completeLiveStream(
      sessionId,
      dto,
      Boolean(request.providerAuthenticated),
    );
  }

  @Post(':sessionId/reactions')
  @UseGuards(SessionAuthGuard)
  async createReaction(
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Body() body: { reaction?: string },
    @Headers('idempotency-key') idempotencyKey: string,
    @Req() request: Request & { user: RequestIdentity },
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.sessionsService.createReaction(sessionId, body, idempotencyKey, request.user);
    response.status(result.statusCode);
    return result.body;
  }

  @Get(':sessionId/participants')
  @UseGuards(SessionAuthGuard)
  async listParticipants(
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Query() query: ListParticipantsDto,
    @Req() request: Request & { user: RequestIdentity },
  ) {
    return this.sessionsService.listParticipants(sessionId, query, request.user);
  }

  @Post(':sessionId/chat/messages')
  @UseGuards(SessionAuthGuard)
  async createChatMessage(
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Body() body: string,
    @Headers('idempotency-key') idempotencyKey: string,
    @Req() request: Request & { user: RequestIdentity },
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.sessionsService.createChatMessage(sessionId, body, idempotencyKey, request.user);
    response.status(result.statusCode);
    return result.body;
  }

  @Get(':sessionId/chat/messages')
  @UseGuards(SessionAuthGuard)
  async listChatMessages(
    @Param('sessionId', new ParseUUIDPipe()) sessionId: string,
    @Query('cursor') cursor: string | undefined,
    @Query('pageSize') pageSize: string | undefined,
    @Req() request: Request & { user: RequestIdentity },
  ) {
    return this.sessionsService.listChatMessages(sessionId, cursor, pageSize, request.user);
  }
}
