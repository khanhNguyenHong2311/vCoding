import {
  ConflictException,
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import { createHash, randomUUID } from 'node:crypto';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { JoinSessionDto } from './dto/join-session.dto';
import type { ListParticipantsDto } from './dto/list-participants.dto';
import { LiveStreamAction, type LiveStreamCommandDto } from './dto/live-stream-command.dto';
import type { ProviderCompletionDto } from './dto/provider-completion.dto';
import { SessionLayout, type UpdatePreferencesDto } from './dto/update-preferences.dto';
import type { RequestIdentity } from './session-auth.guard';

type DbRow = Record<string, unknown>;

function mapChatMessage(row: DbRow) {
  return {
    id: String(row.id),
    sessionId: String(row.session_id),
    senderParticipantId: String(row.sender_participant_id),
    body: String(row.body),
    sentAt: toIso(row.sent_at),
    sequence: Number(row.sequence),
  };
}

function mapReaction(row: DbRow) {
  return {
    id: String(row.id),
    sessionId: String(row.session_id),
    participantId: String(row.participant_id),
    reaction: String(row.reaction),
    createdAt: toIso(row.created_at),
    sequence: Number(row.sequence),
  };
}

function toIso(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function mapParticipant(row: DbRow) {
  return {
    id: String(row.id),
    sessionId: String(row.session_id),
    principalId: String(row.principal_id),
    userId: String(row.user_id),
    displayName: String(row.display_name),
    role: String(row.role),
    status: String(row.status),
    joinedAt: toIso(row.joined_at),
    leftAt: toIso(row.left_at),
    microphoneEnabled: Boolean(row.microphone_enabled),
    cameraEnabled: Boolean(row.camera_enabled),
    version: Number(row.version),
  };
}

function mapSession(row: DbRow, participantCount?: number) {
  return {
    id: String(row.id),
    kind: String(row.kind),
    status: String(row.status),
    designatedHostPrincipalId: String(row.designated_host_principal_id),
    hostParticipantId: row.host_participant_id ? String(row.host_participant_id) : null,
    spotlightedParticipantId: row.spotlighted_participant_id ? String(row.spotlighted_participant_id) : null,
    version: Number(row.version),
    endedAt: toIso(row.ended_at),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
    ...(participantCount !== undefined ? { participantCount } : {}),
  };
}

function mapMediaPreference(row: DbRow) {
  return {
    participantId: String(row.participant_id),
    microphoneDeviceId: row.microphone_device_id ? String(row.microphone_device_id) : null,
    cameraDeviceId: row.camera_device_id ? String(row.camera_device_id) : null,
    speakerDeviceId: row.speaker_device_id ? String(row.speaker_device_id) : null,
    virtualBackgroundId: row.virtual_background_id ? String(row.virtual_background_id) : null,
    updatedAt: toIso(row.updated_at),
  };
}

function mapViewPreference(row: DbRow) {
  return {
    participantId: String(row.participant_id),
    layout: String(row.layout),
    focusedParticipantId: row.focused_participant_id ? String(row.focused_participant_id) : null,
    sidePanel: row.side_panel ? String(row.side_panel) : null,
    pictureInPicture: Boolean(row.picture_in_picture),
    updatedAt: toIso(row.updated_at),
  };
}

function mapStream(row: DbRow | undefined) {
  if (!row) return null;
  return {
    id: String(row.id),
    sessionId: String(row.session_id),
    status: String(row.status),
    version: Number(row.version),
    startedAt: toIso(row.started_at),
    endedAt: toIso(row.ended_at),
    createdAt: toIso(row.created_at),
  };
}

@Injectable()
export class SessionsService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async bootstrapDemoSession(options?: { kind?: 'VIDEO_CONFERENCE' | 'LIVE_STREAM'; asRole?: 'HOST' | 'PARTICIPANT'; status?: 'LOBBY' | 'ENDED' }) {
    const kind = options?.kind === 'LIVE_STREAM' ? 'LIVE_STREAM' : 'VIDEO_CONFERENCE';
    const asParticipant = options?.asRole === 'PARTICIPANT';
    const status = options?.status === 'ENDED' ? 'ENDED' : 'LOBBY';

    const sessionId = randomUUID();
    const callerPrincipalId = randomUUID();
    const callerUserId = `user-${callerPrincipalId.slice(0, 8)}`;
    const hostPrincipalId = asParticipant ? randomUUID() : callerPrincipalId;
    const hostUserId = asParticipant ? `user-${hostPrincipalId.slice(0, 8)}` : callerUserId;

    await this.dataSource.transaction(async (manager) => {
      if (asParticipant) {
        await manager.query('INSERT INTO principals (id, user_id) VALUES (?, ?)', [hostPrincipalId, hostUserId]);
      }
      await manager.query('INSERT INTO principals (id, user_id) VALUES (?, ?)', [callerPrincipalId, callerUserId]);
      await manager.query(
        'INSERT INTO sessions (id, kind, status, designated_host_principal_id, ended_at) VALUES (?, ?, ?, ?, ?)',
        [sessionId, kind, status, hostPrincipalId, status === 'ENDED' ? new Date() : null],
      );
      if (kind === 'LIVE_STREAM') {
        await manager.query(
          "INSERT INTO live_streams (id, session_id, status, version) VALUES (?, ?, 'READY', 1)",
          [randomUUID(), sessionId],
        );
      }
    });

    const secret = this.configService.get<string>('JWT_SECRET');
    const token = await this.jwtService.signAsync(
      { principalId: callerPrincipalId, userId: callerUserId, sessionId },
      { secret },
    );

    return {
      success: true,
      data: {
        sessionId,
        token,
        principalId: callerPrincipalId,
        userId: callerUserId,
        kind,
        status,
        expectedRole: asParticipant ? (kind === 'LIVE_STREAM' ? 'VIEWER' : 'BROADCASTER') : 'HOST',
      },
    };
  }

  async join(sessionId: string, dto: JoinSessionDto, idempotencyKey: string, identity: RequestIdentity) {
    const displayName = dto.displayName.trim();
    if (!displayName || displayName.length > 50) {
      throw new UnprocessableEntityException('Display name must contain 1 to 50 characters.');
    }
    if (!idempotencyKey?.trim()) {
      throw new UnprocessableEntityException('Idempotency-Key is required.');
    }
    if (identity.sessionId !== sessionId || identity.principalId.length === 0) {
      throw new ForbiddenException('The session access context is invalid.');
    }

    const canonicalPayload = {
      sessionId,
      displayName: dto.displayName,
      microphoneEnabled: Boolean(dto.microphoneEnabled),
      cameraEnabled: Boolean(dto.cameraEnabled),
      microphoneDeviceId: dto.microphoneDeviceId ?? null,
      cameraDeviceId: dto.cameraDeviceId ?? null,
      speakerDeviceId: dto.speakerDeviceId ?? null,
      virtualBackgroundId: dto.virtualBackgroundId ?? null,
    };
    const payloadHash = createHash('sha256').update(JSON.stringify(canonicalPayload)).digest('hex');

    return this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const prior = (await manager.query(
        'SELECT ir.payload_hash AS payloadHash, r.status_code AS statusCode, r.response_body AS responseBody FROM idempotency_records ir JOIN idempotency_responses r ON r.id = ir.response_reference WHERE ir.principal_id = ? AND ir.session_id = ? AND ir.operation = ? AND ir.idempotency_key = ? AND ir.expires_at > CURRENT_TIMESTAMP(3)',
        [identity.principalId, sessionId, 'SESSION_JOIN', idempotencyKey.trim()],
      )) as Array<{ payloadHash: string; statusCode: number; responseBody: unknown }>;
      if (prior.length > 0) {
        if (prior[0].payloadHash !== payloadHash) {
          throw new ConflictException('The idempotency key was already used with a different request.');
        }
        const parsedBody =
          typeof prior[0].responseBody === 'string'
            ? (JSON.parse(prior[0].responseBody) as Record<string, unknown>)
            : prior[0].responseBody;
        return { statusCode: Number(prior[0].statusCode) || 201, body: parsedBody };
      }

      const sessions = (await manager.query('SELECT * FROM sessions WHERE id = ? FOR UPDATE', [sessionId])) as DbRow[];
      const session = sessions[0];
      if (!session) throw new NotFoundException('Session not found.');
      if (session.status === 'ENDED') throw new ConflictException('This session has ended.');

      const principals = (await manager.query('SELECT user_id AS userId FROM principals WHERE id = ?', [
        identity.principalId,
      ])) as Array<{ userId: string }>;
      if (!principals[0] || principals[0].userId !== identity.userId) {
        throw new ForbiddenException('The session access context is invalid.');
      }

      if (dto.virtualBackgroundId !== undefined && dto.virtualBackgroundId !== null) {
        const backgrounds = await manager.query('SELECT id FROM virtual_backgrounds WHERE id = ? AND active = 1', [
          dto.virtualBackgroundId,
        ]);
        if (backgrounds.length === 0) {
          throw new UnprocessableEntityException('The selected virtual background is unavailable.');
        }
      }

      const joined = (await manager.query(
        "SELECT principal_id AS principalId, role FROM participants WHERE session_id = ? AND status = 'JOINED'",
        [sessionId],
      )) as Array<{ principalId: string; role: string }>;

      if (joined.some((p) => p.principalId === identity.principalId)) {
        throw new ConflictException('The participant is already in this session.');
      }

      const role =
        identity.principalId === session.designated_host_principal_id
          ? 'HOST'
          : session.kind === 'LIVE_STREAM'
            ? 'VIEWER'
            : 'BROADCASTER';

      const limit = session.kind === 'LIVE_STREAM' ? 1000 : 100;
      if (joined.length >= limit) {
        throw new ConflictException('This session is full.');
      }
      if (
        session.kind === 'LIVE_STREAM' &&
        role !== 'VIEWER' &&
        joined.filter((p) => p.role !== 'VIEWER').length >= 10
      ) {
        throw new ConflictException('This session stage is full.');
      }

      const participantId = randomUUID();
      const microphoneEnabled = role === 'VIEWER' ? false : Boolean(dto.microphoneEnabled);
      const cameraEnabled = role === 'VIEWER' ? false : Boolean(dto.cameraEnabled);

      await manager.query(
        "INSERT INTO participants (id, session_id, principal_id, user_id, display_name, role, status, microphone_enabled, camera_enabled, version) VALUES (?, ?, ?, ?, ?, ?, 'JOINED', ?, ?, 1)",
        [
          participantId,
          sessionId,
          identity.principalId,
          identity.userId,
          displayName,
          role,
          microphoneEnabled ? 1 : 0,
          cameraEnabled ? 1 : 0,
        ],
      );
      await manager.query(
        'INSERT INTO media_preferences (participant_id, microphone_device_id, camera_device_id, speaker_device_id, virtual_background_id) VALUES (?, ?, ?, ?, ?)',
        [
          participantId,
          dto.microphoneDeviceId ?? null,
          dto.cameraDeviceId ?? null,
          dto.speakerDeviceId ?? null,
          dto.virtualBackgroundId ?? null,
        ],
      );
      await manager.query(
        "INSERT INTO view_preferences (participant_id, layout, picture_in_picture) VALUES (?, 'EQUAL_PROMINENCE', 0)",
        [participantId],
      );

      if (role === 'HOST') {
        await manager.query(
          "UPDATE sessions SET host_participant_id = ?, status = 'LIVE', version = version + 1 WHERE id = ?",
          [participantId, sessionId],
        );
      } else {
        await manager.query('UPDATE sessions SET version = version + 1 WHERE id = ?', [sessionId]);
      }

      const updatedSession = ((await manager.query('SELECT * FROM sessions WHERE id = ?', [sessionId])) as DbRow[])[0];
      const participant = ((await manager.query('SELECT * FROM participants WHERE id = ?', [participantId])) as DbRow[])[0];
      const media = ((await manager.query('SELECT * FROM media_preferences WHERE participant_id = ?', [
        participantId,
      ])) as DbRow[])[0];
      const view = ((await manager.query('SELECT * FROM view_preferences WHERE participant_id = ?', [
        participantId,
      ])) as DbRow[])[0];
      let streams = (await manager.query('SELECT * FROM live_streams WHERE session_id = ?', [sessionId])) as DbRow[];
      if (streams.length === 0 && role === 'HOST' && String(updatedSession.kind) === 'LIVE_STREAM') {
        await manager.query(
          "INSERT INTO live_streams (id, session_id, status, version) VALUES (?, ?, 'READY', 1)",
          [randomUUID(), sessionId],
        );
        streams = (await manager.query('SELECT * FROM live_streams WHERE session_id = ?', [sessionId])) as DbRow[];
      }

      const response = {
        success: true,
        message: 'Session joined successfully.',
        data: {
          participant: mapParticipant(participant),
          session: mapSession(updatedSession, joined.length + 1),
          stream: mapStream(streams[0]),
          media: mapMediaPreference(media),
          view: mapViewPreference(view),
        },
      };

      const responseId = randomUUID();
      await manager.query('INSERT INTO idempotency_responses (id, status_code, response_body) VALUES (?, 201, ?)', [
        responseId,
        JSON.stringify(response),
      ]);
      await manager.query(
        'INSERT INTO idempotency_records (principal_id, session_id, operation, idempotency_key, payload_hash, response_reference, completed_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP(3), DATE_ADD(CURRENT_TIMESTAMP(3), INTERVAL 24 HOUR))',
        [identity.principalId, sessionId, 'SESSION_JOIN', idempotencyKey.trim(), payloadHash, responseId],
      );

      return { statusCode: 201, body: response };
    });
  }

  async getState(sessionId: string, identity: RequestIdentity, reactionCursor?: string) {
    if (identity.sessionId !== sessionId || !identity.principalId) {
      throw new ForbiddenException('The session access context is invalid.');
    }

    const principals = (await this.dataSource.query('SELECT user_id AS userId FROM principals WHERE id = ?', [
      identity.principalId,
    ])) as Array<{ userId: string }>;
    if (!principals[0] || principals[0].userId !== identity.userId) {
      throw new ForbiddenException('The session access context is invalid.');
    }

    const sessions = (await this.dataSource.query('SELECT * FROM sessions WHERE id = ?', [sessionId])) as DbRow[];
    const session = sessions[0];
    if (!session) throw new NotFoundException('Session not found.');

    const selfRows = (await this.dataSource.query(
      "SELECT * FROM participants WHERE session_id = ? AND principal_id = ? ORDER BY CASE WHEN status = 'JOINED' THEN 0 ELSE 1 END, joined_at DESC, id DESC LIMIT 1",
      [sessionId, identity.principalId],
    )) as DbRow[];
    const selfParticipantRow = selfRows[0];
    if (!selfParticipantRow || (String(session.status) !== 'ENDED' && String(selfParticipantRow.status) !== 'JOINED')) {
      throw new ForbiddenException('Caller is not an active participant in this session.');
    }

    const cursorSeq =
      reactionCursor !== undefined ? this.decodeReactionCursor(reactionCursor, sessionId).sequence : 0;

    const participantId = String(selfParticipantRow.id);
    const joinedCountRows = (await this.dataSource.query(
      "SELECT COUNT(*) AS cnt FROM participants WHERE session_id = ? AND status = 'JOINED'",
      [sessionId],
    )) as Array<{ cnt: number }>;
    const participantCount = Number(joinedCountRows[0]?.cnt ?? 1);

    const mediaRows = (await this.dataSource.query('SELECT * FROM media_preferences WHERE participant_id = ?', [
      participantId,
    ])) as DbRow[];
    const viewRows = (await this.dataSource.query('SELECT * FROM view_preferences WHERE participant_id = ?', [
      participantId,
    ])) as DbRow[];
    const streamRows = (await this.dataSource.query('SELECT * FROM live_streams WHERE session_id = ?', [
      sessionId,
    ])) as DbRow[];
    const recordingRows = (await this.dataSource.query(
      'SELECT * FROM recordings WHERE session_id = ? ORDER BY created_at DESC, id DESC LIMIT 1',
      [sessionId],
    )) as DbRow[];
    const shareRows = (await this.dataSource.query(
      "SELECT * FROM content_shares WHERE session_id = ? AND status = 'ACTIVE' LIMIT 1",
      [sessionId],
    )) as DbRow[];
    const isHost = String(selfParticipantRow.role) === 'HOST';
    const stageRequestRows = (await this.dataSource.query(
      isHost
        ? 'SELECT * FROM stage_requests WHERE session_id = ? ORDER BY created_at ASC, id ASC'
        : 'SELECT * FROM stage_requests WHERE session_id = ? AND participant_id = ? ORDER BY created_at ASC, id ASC',
      isHost ? [sessionId] : [sessionId, participantId],
    )) as DbRow[];

    const reactionRows = (await this.dataSource.query(
      'SELECT * FROM reaction_events WHERE session_id = ? AND sequence > ? ORDER BY sequence ASC LIMIT 50',
      [sessionId, cursorSeq],
    )) as DbRow[];
    const highWaterSeq =
      reactionRows.length > 0 ? Number(reactionRows[reactionRows.length - 1].sequence) : cursorSeq;
    const nextReactionCursor = this.encodeReactionCursor(sessionId, highWaterSeq);

    return {
      success: true,
      message: 'Session state retrieved successfully.',
      data: {
        session: mapSession(session, participantCount),
        selfParticipant: mapParticipant(selfParticipantRow),
        stream: mapStream(streamRows[0]),
        recording: recordingRows[0] ?? null,
        share: shareRows[0] ?? null,
        media: mediaRows[0] ? mapMediaPreference(mediaRows[0]) : null,
        view: viewRows[0] ? mapViewPreference(viewRows[0]) : null,
        stageRequests: stageRequestRows,
        reactions: reactionRows,
        nextReactionCursor,
      },
    };
  }

  async updatePreferences(
    sessionId: string,
    participantId: string,
    dto: UpdatePreferencesDto,
    idempotencyKey: string,
    identity: RequestIdentity,
  ) {
    const normalizedKey = idempotencyKey?.trim();
    if (!normalizedKey) throw new UnprocessableEntityException('Idempotency-Key is required.');
    if (dto.layout === null || dto.pictureInPicture === null) {
      throw new BadRequestException('layout and pictureInPicture cannot be null.');
    }
    if (identity.sessionId !== sessionId || !identity.principalId) {
      throw new ForbiddenException('The session access context is invalid.');
    }

    const canonicalPayload = { sessionId, participantId, ...dto };
    const payloadHash = createHash('sha256').update(JSON.stringify(canonicalPayload)).digest('hex');

    return this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const prior = (await manager.query(
        'SELECT ir.payload_hash AS payloadHash, r.status_code AS statusCode, r.response_body AS responseBody FROM idempotency_records ir JOIN idempotency_responses r ON r.id = ir.response_reference WHERE ir.principal_id = ? AND ir.session_id = ? AND ir.operation = ? AND ir.idempotency_key = ? AND ir.expires_at > CURRENT_TIMESTAMP(3)',
        [identity.principalId, sessionId, 'PREFERENCES_UPDATE', normalizedKey],
      )) as Array<{ payloadHash: string; statusCode: number; responseBody: unknown }>;
      if (prior.length > 0) {
        if (prior[0].payloadHash !== payloadHash) {
          throw new ConflictException('The idempotency key was already used with a different request.');
        }
        const parsedBody = typeof prior[0].responseBody === 'string' ? JSON.parse(prior[0].responseBody) : prior[0].responseBody;
        return { statusCode: Number(prior[0].statusCode) || 200, body: parsedBody };
      }

      const sessionRows = (await manager.query('SELECT * FROM sessions WHERE id = ? FOR UPDATE', [sessionId])) as DbRow[];
      const session = sessionRows[0];
      if (!session) throw new NotFoundException('Session not found.');
      const participantRows = (await manager.query(
        "SELECT * FROM participants WHERE id = ? AND session_id = ? AND principal_id = ? AND status = 'JOINED' FOR UPDATE",
        [participantId, sessionId, identity.principalId],
      )) as DbRow[];
      if (!participantRows[0]) throw new ForbiddenException('The session access context is invalid.');

      const mediaRows = (await manager.query('SELECT * FROM media_preferences WHERE participant_id = ? FOR UPDATE', [participantId])) as DbRow[];
      const viewRows = (await manager.query('SELECT * FROM view_preferences WHERE participant_id = ? FOR UPDATE', [participantId])) as DbRow[];
      if (!mediaRows[0] || !viewRows[0]) throw new NotFoundException('Participant preferences not found.');
      if (dto.layout === SessionLayout.PRESENTER) {
        const shares = await manager.query("SELECT id FROM content_shares WHERE session_id = ? AND status = 'ACTIVE' LIMIT 1", [sessionId]);
        if (shares.length === 0) throw new UnprocessableEntityException('Presenter layout requires an active content share.');
      }

      const media = mediaRows[0];
      const view = viewRows[0];
      const pictureInPicture = dto.pictureInPicture ?? Boolean(view.picture_in_picture);
      const sidePanel = pictureInPicture ? null : (dto.sidePanel !== undefined ? dto.sidePanel : (view.side_panel ?? null));
      const nextLayout = dto.layout ?? String(view.layout);
      const nextFocusedParticipantId = dto.focusedParticipantId !== undefined ? dto.focusedParticipantId : (view.focused_participant_id ?? null);
      await manager.query(
        'UPDATE media_preferences SET microphone_device_id = ?, camera_device_id = ?, speaker_device_id = ?, virtual_background_id = ?, updated_at = CURRENT_TIMESTAMP(3) WHERE participant_id = ?',
        [
          dto.microphoneDeviceId !== undefined ? dto.microphoneDeviceId : (media.microphone_device_id ?? null),
          dto.cameraDeviceId !== undefined ? dto.cameraDeviceId : (media.camera_device_id ?? null),
          dto.speakerDeviceId !== undefined ? dto.speakerDeviceId : (media.speaker_device_id ?? null),
          dto.virtualBackgroundId !== undefined ? dto.virtualBackgroundId : (media.virtual_background_id ?? null),
          participantId,
        ],
      );
      await manager.query(
        'UPDATE view_preferences SET layout = ?, focused_participant_id = ?, side_panel = ?, picture_in_picture = ?, updated_at = CURRENT_TIMESTAMP(3) WHERE participant_id = ?',
        [nextLayout, nextFocusedParticipantId, sidePanel, pictureInPicture ? 1 : 0, participantId],
      );
      await manager.query('UPDATE sessions SET version = version + 1, updated_at = CURRENT_TIMESTAMP(3) WHERE id = ?', [sessionId]);
      const updatedMedia = ((await manager.query('SELECT * FROM media_preferences WHERE participant_id = ?', [participantId])) as DbRow[])[0];
      const updatedView = ((await manager.query('SELECT * FROM view_preferences WHERE participant_id = ?', [participantId])) as DbRow[])[0];
      const updatedSession = ((await manager.query('SELECT * FROM sessions WHERE id = ?', [sessionId])) as DbRow[])[0];
      const responseBody = {
        success: true,
        message: 'Session preferences updated successfully.',
        data: { media: mapMediaPreference(updatedMedia), view: mapViewPreference(updatedView), sessionVersion: Number(updatedSession.version) },
      };
      const responseId = randomUUID();
      await manager.query('INSERT INTO idempotency_responses (id, status_code, response_body) VALUES (?, 200, ?)', [responseId, JSON.stringify(responseBody)]);
      await manager.query(
        'INSERT INTO idempotency_records (principal_id, session_id, operation, idempotency_key, payload_hash, response_reference, completed_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP(3), DATE_ADD(CURRENT_TIMESTAMP(3), INTERVAL 24 HOUR))',
        [identity.principalId, sessionId, 'PREFERENCES_UPDATE', normalizedKey, payloadHash, responseId],
      );
      return { statusCode: 200, body: responseBody };
    });
  }

  async controlLiveStream(
    sessionId: string,
    dto: LiveStreamCommandDto,
    idempotencyKey: string,
    identity: RequestIdentity,
  ) {
    const normalizedKey = idempotencyKey?.trim();
    if (!normalizedKey) {
      throw new UnprocessableEntityException('Idempotency-Key is required.');
    }
    if (identity.sessionId !== sessionId || !identity.principalId) {
      throw new ForbiddenException('The session access context is invalid.');
    }
    if (dto.action !== LiveStreamAction.START) {
      throw new UnprocessableEntityException('Only START is supported for this operation.');
    }

    const canonicalPayload = { sessionId, action: dto.action, expectedVersion: dto.expectedVersion };
    const payloadHash = createHash('sha256').update(JSON.stringify(canonicalPayload)).digest('hex');

    return this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const prior = (await manager.query(
        'SELECT ir.payload_hash AS payloadHash, r.status_code AS statusCode, r.response_body AS responseBody FROM idempotency_records ir JOIN idempotency_responses r ON r.id = ir.response_reference WHERE ir.principal_id = ? AND ir.session_id = ? AND ir.operation = ? AND ir.idempotency_key = ? AND ir.expires_at > CURRENT_TIMESTAMP(3)',
        [identity.principalId, sessionId, 'LIVE_STREAM_CONTROL', normalizedKey],
      )) as Array<{ payloadHash: string; statusCode: number; responseBody: unknown }>;
      if (prior.length > 0) {
        if (prior[0].payloadHash !== payloadHash) {
          throw new ConflictException('The idempotency key was already used with a different request.');
        }
        const parsedBody =
          typeof prior[0].responseBody === 'string'
            ? (JSON.parse(prior[0].responseBody) as Record<string, unknown>)
            : prior[0].responseBody;
        return { statusCode: Number(prior[0].statusCode) || 200, body: parsedBody };
      }

      const sessions = (await manager.query('SELECT * FROM sessions WHERE id = ? FOR UPDATE', [sessionId])) as DbRow[];
      const session = sessions[0];
      if (!session) throw new NotFoundException('Session not found.');
      if (session.kind !== 'LIVE_STREAM' || session.status !== 'LIVE') {
        throw new ConflictException('The live stream session is not ready to start.');
      }

      const principals = (await manager.query('SELECT user_id AS userId FROM principals WHERE id = ?', [identity.principalId])) as Array<{ userId: string }>;
      if (!principals[0] || principals[0].userId !== identity.userId) {
        throw new ForbiddenException('The session access context is invalid.');
      }
      const participants = (await manager.query(
        "SELECT id FROM participants WHERE session_id = ? AND principal_id = ? AND status = 'JOINED' AND role = 'HOST' LIMIT 1",
        [sessionId, identity.principalId],
      )) as DbRow[];
      if (participants.length === 0) {
        throw new ForbiddenException('Only the joined host can start this live stream.');
      }

      const streams = (await manager.query('SELECT * FROM live_streams WHERE session_id = ? FOR UPDATE', [sessionId])) as DbRow[];
      const stream = streams[0];
      if (!stream) throw new NotFoundException('Live stream not found.');
      if (stream.status !== 'READY') {
        throw new ConflictException('The live stream is not ready to start.');
      }
      if (Number(stream.version) !== dto.expectedVersion) {
        throw new ConflictException('The live stream version is stale.');
      }

      await manager.query(
        "UPDATE live_streams SET status = 'STARTING', version = version + 1, ended_at = NULL WHERE id = ?",
        [stream.id],
      );
      const updatedStream = ((await manager.query('SELECT * FROM live_streams WHERE id = ?', [stream.id])) as DbRow[])[0];
      const responseBody = {
        success: true,
        message: 'Live stream command accepted.',
        data: {
          stream: mapStream(updatedStream),
          session: mapSession(session),
        },
      };
      const responseId = randomUUID();
      await manager.query('INSERT INTO idempotency_responses (id, status_code, response_body) VALUES (?, 200, ?)', [
        responseId,
        JSON.stringify(responseBody),
      ]);
      await manager.query(
        'INSERT INTO idempotency_records (principal_id, session_id, operation, idempotency_key, payload_hash, response_reference, completed_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP(3), DATE_ADD(CURRENT_TIMESTAMP(3), INTERVAL 24 HOUR))',
        [identity.principalId, sessionId, 'LIVE_STREAM_CONTROL', normalizedKey, payloadHash, responseId],
      );
      if (process.env.DISABLE_AUTO_PROVIDER_COMPLETION !== '1') {
        const streamId = String(updatedStream.id);
        const startingVersion = Number(updatedStream.version);
        setTimeout(() => {
          void this.completeLiveStream(
            sessionId,
            { resourceId: streamId, expectedVersion: startingVersion, succeeded: true },
            true,
          ).catch(() => undefined);
        }, 900);
      }
      return { statusCode: 200, body: responseBody };
    });
  }

  async completeLiveStream(
    sessionId: string,
    dto: ProviderCompletionDto,
    providerAuthenticated: boolean,
  ) {
    if (!providerAuthenticated) {
      throw new UnauthorizedException('Provider authentication is required.');
    }

    return this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const sessions = (await manager.query('SELECT * FROM sessions WHERE id = ? FOR UPDATE', [sessionId])) as DbRow[];
      const session = sessions[0];
      if (!session) throw new NotFoundException('Session not found.');
      if (String(session.kind) !== 'LIVE_STREAM' || String(session.status) !== 'LIVE') {
        throw new ConflictException('The session is not active for live stream completion.');
      }

      const streams = (await manager.query(
        'SELECT * FROM live_streams WHERE session_id = ? FOR UPDATE',
        [sessionId],
      )) as DbRow[];
      const stream = streams[0];
      if (!stream || String(stream.id) !== dto.resourceId) {
        throw new NotFoundException('Live stream not found.');
      }
      if (String(stream.status) !== 'STARTING') {
        throw new ConflictException('The live stream is not in STARTING state.');
      }
      if (Number(stream.version) !== dto.expectedVersion) {
        throw new ConflictException('The live stream version is stale.');
      }

      if (dto.succeeded) {
        await manager.query(
          "UPDATE live_streams SET status = 'LIVE', version = version + 1, started_at = COALESCE(started_at, CURRENT_TIMESTAMP(3)), ended_at = NULL WHERE id = ?",
          [stream.id],
        );
      } else {
        await manager.query(
          "UPDATE live_streams SET status = 'READY', version = version + 1 WHERE id = ?",
          [stream.id],
        );
      }

      await manager.query(
        'UPDATE sessions SET version = version + 1, updated_at = CURRENT_TIMESTAMP(3) WHERE id = ?',
        [sessionId],
      );

      const updatedSession = ((await manager.query('SELECT * FROM sessions WHERE id = ?', [sessionId])) as DbRow[])[0];
      const updatedStream = ((await manager.query('SELECT * FROM live_streams WHERE id = ?', [stream.id])) as DbRow[])[0];

      return {
        success: true,
        message: 'Live stream completion processed.',
        data: {
          stream: mapStream(updatedStream),
          session: mapSession(updatedSession),
        },
      };
    });
  }

  async listParticipants(sessionId: string, query: ListParticipantsDto, identity: RequestIdentity) {
    if (identity.sessionId !== sessionId || !identity.principalId) {
      throw new ForbiddenException('The session access context is invalid.');
    }

    const principals = (await this.dataSource.query(
      'SELECT user_id AS userId FROM principals WHERE id = ?',
      [identity.principalId],
    )) as Array<{ userId: string }>;
    if (!principals[0] || principals[0].userId !== identity.userId) {
      throw new ForbiddenException('The session access context is invalid.');
    }

    const sessions = (await this.dataSource.query('SELECT id, status FROM sessions WHERE id = ?', [sessionId])) as DbRow[];
    const session = sessions[0];
    if (!session) throw new NotFoundException('Session not found.');
    if (session.status === 'ENDED') throw new NotFoundException('Session participants are unavailable.');

    const selfRows = (await this.dataSource.query(
      "SELECT id FROM participants WHERE session_id = ? AND principal_id = ? AND status = 'JOINED'",
      [sessionId, identity.principalId],
    )) as DbRow[];
    if (!selfRows[0]) throw new ForbiddenException('Caller is not an active participant in this session.');

    const cursor = query.cursor !== undefined ? this.decodeParticipantCursor(query.cursor, sessionId) : null;
    const parameters: unknown[] = [sessionId];
    let condition = '';
    if (cursor) {
      condition = 'AND (p.joined_at > ? OR (p.joined_at = ? AND p.id > ?))';
      parameters.push(cursor.joinedAt, cursor.joinedAt, cursor.id);
    }
    parameters.push(query.pageSize + 1);
    const rows = (await this.dataSource.query(
      `SELECT p.* FROM participants p WHERE p.session_id = ? AND p.status = 'JOINED' ${condition} ORDER BY p.joined_at ASC, p.id ASC LIMIT ?`,
      parameters,
    )) as DbRow[];
    const hasNext = rows.length > query.pageSize;
    const items = rows.slice(0, query.pageSize).map(mapParticipant);
    const last = rows[query.pageSize - 1];
    const lastJoinedAtIso = last ? toIso(last.joined_at) : null;
    return {
      success: true,
      message: 'Session participants retrieved successfully.',
      data: {
        items,
        nextCursor:
          hasNext && last && lastJoinedAtIso
            ? this.encodeParticipantCursor(sessionId, lastJoinedAtIso, String(last.id))
            : null,
      },
    };
  }

  async createChatMessage(sessionId: string, body: string, idempotencyKey: string, identity: RequestIdentity) {
    if (typeof body !== 'string') throw new BadRequestException('The request could not be completed.');
    if (!idempotencyKey?.trim()) throw new UnprocessableEntityException('Idempotency-Key is required.');
    if (identity.sessionId !== sessionId || !identity.principalId) {
      throw new ForbiddenException('The session access context is invalid.');
    }
    const trimmedBody = body.trim();
    if (!trimmedBody || trimmedBody.length > 1000) {
      throw new UnprocessableEntityException('Message body must contain 1 to 1000 characters.');
    }
    const canonicalPayload = { sessionId, body: trimmedBody };
    const payloadHash = createHash('sha256').update(JSON.stringify(canonicalPayload)).digest('hex');

    return this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const prior = (await manager.query(
        'SELECT ir.payload_hash AS payloadHash, r.status_code AS statusCode, r.response_body AS responseBody FROM idempotency_records ir JOIN idempotency_responses r ON r.id = ir.response_reference WHERE ir.principal_id = ? AND ir.session_id = ? AND ir.operation = ? AND ir.idempotency_key = ? AND ir.expires_at > CURRENT_TIMESTAMP(3)',
        [identity.principalId, sessionId, 'CHAT_MESSAGE_CREATE', idempotencyKey.trim()],
      )) as Array<{ payloadHash: string; statusCode: number; responseBody: unknown }>;
      if (prior.length > 0) {
        if (prior[0].payloadHash !== payloadHash) {
          throw new ConflictException('The idempotency key was already used with a different request.');
        }
        const parsedBody = typeof prior[0].responseBody === 'string' ? JSON.parse(prior[0].responseBody) : prior[0].responseBody;
        return { statusCode: Number(prior[0].statusCode) || 201, body: parsedBody };
      }

      const sessions = (await manager.query('SELECT * FROM sessions WHERE id = ? FOR UPDATE', [sessionId])) as DbRow[];
      const session = sessions[0];
      if (!session) throw new NotFoundException('Session not found.');
      if (session.status === 'ENDED') throw new ConflictException('This session has ended.');
      const principals = (await manager.query('SELECT user_id AS userId FROM principals WHERE id = ?', [identity.principalId])) as Array<{ userId: string }>;
      if (!principals[0] || principals[0].userId !== identity.userId) {
        throw new ForbiddenException('The session access context is invalid.');
      }
      const participants = (await manager.query(
        "SELECT id FROM participants WHERE id = (SELECT id FROM participants WHERE session_id = ? AND principal_id = ? AND status = 'JOINED' LIMIT 1)",
        [sessionId, identity.principalId],
      )) as DbRow[];
      const participant = participants[0];
      if (!participant) throw new ForbiddenException('Caller is not an active participant in this session.');

      const sequence = Number(session.version) + 1;
      const messageId = randomUUID();
      await manager.query(
        'INSERT INTO chat_messages (id, session_id, sender_participant_id, body, sent_at, sequence) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP(3), ?)',
        [messageId, sessionId, String(participant.id), trimmedBody, sequence],
      );
      await manager.query('UPDATE sessions SET version = version + 1 WHERE id = ?', [sessionId]);
      const messageRows = (await manager.query('SELECT * FROM chat_messages WHERE id = ?', [messageId])) as DbRow[];
      const responseBody = {
        success: true,
        message: 'Chat message created successfully.',
        data: { message: mapChatMessage(messageRows[0]) },
      };
      const responseId = randomUUID();
      await manager.query('INSERT INTO idempotency_responses (id, status_code, response_body) VALUES (?, 201, ?)', [responseId, JSON.stringify(responseBody)]);
      await manager.query(
        'INSERT INTO idempotency_records (principal_id, session_id, operation, idempotency_key, payload_hash, response_reference, completed_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP(3), DATE_ADD(CURRENT_TIMESTAMP(3), INTERVAL 24 HOUR))',
        [identity.principalId, sessionId, 'CHAT_MESSAGE_CREATE', idempotencyKey.trim(), payloadHash, responseId],
      );
      return { statusCode: 201, body: responseBody };
    });
  }

  async createReaction(sessionId: string, body: { reaction?: string }, idempotencyKey: string, identity: RequestIdentity) {
    if (!body || typeof body.reaction !== 'string') {
      throw new BadRequestException('The request could not be completed.');
    }
    if (!idempotencyKey?.trim()) throw new UnprocessableEntityException('Idempotency-Key is required.');
    if (identity.sessionId !== sessionId || !identity.principalId) {
      throw new ForbiddenException('The session access context is invalid.');
    }
    const allowed = ['LIKE', 'CLAP', 'HEART', 'CELEBRATE', 'HAND', 'SURPRISE'] as const;
    if (!allowed.includes(body.reaction as (typeof allowed)[number])) {
      throw new BadRequestException('The request could not be completed.');
    }
    const reaction = body.reaction;
    const canonicalPayload = { sessionId, reaction };
    const payloadHash = createHash('sha256').update(JSON.stringify(canonicalPayload)).digest('hex');

    return this.dataSource.transaction('SERIALIZABLE', async (manager) => {
      const prior = (await manager.query(
        'SELECT ir.payload_hash AS payloadHash, r.status_code AS statusCode, r.response_body AS responseBody FROM idempotency_records ir JOIN idempotency_responses r ON r.id = ir.response_reference WHERE ir.principal_id = ? AND ir.session_id = ? AND ir.operation = ? AND ir.idempotency_key = ? AND ir.expires_at > CURRENT_TIMESTAMP(3)',
        [identity.principalId, sessionId, 'REACTION_CREATE', idempotencyKey.trim()],
      )) as Array<{ payloadHash: string; statusCode: number; responseBody: unknown }>;
      if (prior.length > 0) {
        if (prior[0].payloadHash !== payloadHash) {
          throw new ConflictException('The idempotency key was already used with a different request.');
        }
        const parsedBody = typeof prior[0].responseBody === 'string' ? JSON.parse(prior[0].responseBody) : prior[0].responseBody;
        return { statusCode: Number(prior[0].statusCode) || 201, body: parsedBody };
      }

      const sessions = (await manager.query('SELECT * FROM sessions WHERE id = ? FOR UPDATE', [sessionId])) as DbRow[];
      const session = sessions[0];
      if (!session) throw new NotFoundException('Session not found.');
      if (session.status === 'ENDED') throw new ConflictException('This session has ended.');
      const principals = (await manager.query('SELECT user_id AS userId FROM principals WHERE id = ?', [identity.principalId])) as Array<{ userId: string }>;
      if (!principals[0] || principals[0].userId !== identity.userId) {
        throw new ForbiddenException('The session access context is invalid.');
      }
      const participants = (await manager.query(
        "SELECT id FROM participants WHERE session_id = ? AND principal_id = ? AND status = 'JOINED' LIMIT 1",
        [sessionId, identity.principalId],
      )) as DbRow[];
      const participant = participants[0];
      if (!participant) throw new ForbiddenException('Caller is not an active participant in this session.');

      const sequence = Number(session.version) + 1;
      const reactionId = randomUUID();
      await manager.query(
        'INSERT INTO reaction_events (id, session_id, participant_id, reaction, created_at, sequence) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP(3), ?)',
        [reactionId, sessionId, String(participant.id), reaction, sequence],
      );
      await manager.query('UPDATE sessions SET version = version + 1 WHERE id = ?', [sessionId]);
      const reactionRows = (await manager.query('SELECT * FROM reaction_events WHERE id = ?', [reactionId])) as DbRow[];
      const responseBody = {
        success: true,
        message: 'Reaction created successfully.',
        data: { reaction: mapReaction(reactionRows[0]) },
      };
      const responseId = randomUUID();
      await manager.query('INSERT INTO idempotency_responses (id, status_code, response_body) VALUES (?, 201, ?)', [responseId, JSON.stringify(responseBody)]);
      await manager.query(
        'INSERT INTO idempotency_records (principal_id, session_id, operation, idempotency_key, payload_hash, response_reference, completed_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP(3), DATE_ADD(CURRENT_TIMESTAMP(3), INTERVAL 24 HOUR))',
        [identity.principalId, sessionId, 'REACTION_CREATE', idempotencyKey.trim(), payloadHash, responseId],
      );
      return { statusCode: 201, body: responseBody };
    });
  }

  async listChatMessages(sessionId: string, cursor: string | undefined, pageSizeRaw: string | undefined, identity: RequestIdentity) {
    if (identity.sessionId !== sessionId || !identity.principalId) {
      throw new ForbiddenException('The session access context is invalid.');
    }
    const pageSize = pageSizeRaw === undefined ? 50 : Number(pageSizeRaw);
    if (!Number.isInteger(pageSize) || pageSize <= 0 || pageSize > 50) {
      throw new BadRequestException('The request could not be completed.');
    }
    const sessionRows = (await this.dataSource.query('SELECT id, status FROM sessions WHERE id = ?', [sessionId])) as DbRow[];
    const session = sessionRows[0];
    if (!session) throw new NotFoundException('Session not found.');
    if (session.status === 'ENDED') throw new NotFoundException('Session chat is unavailable.');
    const principalRows = (await this.dataSource.query('SELECT user_id AS userId FROM principals WHERE id = ?', [identity.principalId])) as Array<{ userId: string }>;
    if (!principalRows[0] || principalRows[0].userId !== identity.userId) throw new ForbiddenException('The session access context is invalid.');
    const participantRows = (await this.dataSource.query("SELECT id FROM participants WHERE session_id = ? AND principal_id = ? AND status = 'JOINED'", [sessionId, identity.principalId])) as DbRow[];
    if (!participantRows[0]) throw new ForbiddenException('Caller is not an active participant in this session.');
    let afterSequence = 0;
    if (cursor !== undefined) {
      try {
        const payload = this.verifyCursorPayload(cursor, 'messages', sessionId);
        afterSequence = Number(payload.sequence);
        if (!Number.isInteger(afterSequence) || afterSequence < 0) throw new Error('invalid sequence');
      } catch {
        throw new BadRequestException('The message cursor is invalid.');
      }
    }
    const rows = (await this.dataSource.query(
      'SELECT * FROM chat_messages WHERE session_id = ? AND sequence > ? ORDER BY sequence ASC LIMIT ?',
      [sessionId, afterSequence, pageSize + 1],
    )) as DbRow[];
    const hasNext = rows.length > pageSize;
    const items = rows.slice(0, pageSize).map(mapChatMessage);
    const last = items[items.length - 1];
    return {
      success: true,
      message: 'Chat messages retrieved successfully.',
      data: { items, nextCursor: hasNext && last ? this.signCursorPayload({ collection: 'messages', sessionId, sequence: last.sequence }) : null },
    };
  }

  private signCursorPayload(payloadObj: Record<string, unknown>): string {
    const payload = JSON.stringify(payloadObj);
    const secret = this.configService.get<string>('JWT_SECRET') ?? '';
    const signature = createHmac('sha256', secret).update(payload).digest('hex');
    return Buffer.from(JSON.stringify({ payload, signature }), 'utf8').toString('base64url');
  }

  private verifyCursorPayload(cursor: string, expectedCollection: 'participants' | 'reactions' | 'messages', sessionId: string) {
    const decoded = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as {
      payload?: string;
      signature?: string;
    };
    if (!decoded.payload || !decoded.signature) {
      throw new Error('missing cursor fields');
    }
    const secret = this.configService.get<string>('JWT_SECRET') ?? '';
    const expected = createHmac('sha256', secret).update(decoded.payload).digest('hex');
    const expectedBuf = Buffer.from(expected, 'utf8');
    const actualBuf = Buffer.from(decoded.signature, 'utf8');
    if (expectedBuf.length !== actualBuf.length || !timingSafeEqual(expectedBuf, actualBuf)) {
      throw new Error('invalid signature');
    }
    const payload = JSON.parse(decoded.payload) as Record<string, unknown>;
    if (payload.collection !== expectedCollection || payload.sessionId !== sessionId) {
      throw new Error('invalid cursor binding');
    }
    return payload;
  }

  private encodeParticipantCursor(sessionId: string, joinedAt: string, id: string): string {
    return this.signCursorPayload({ collection: 'participants', sessionId, joinedAt, id });
  }

  private decodeParticipantCursor(cursor: string, sessionId: string): { joinedAt: Date; id: string } {
    try {
      const payload = this.verifyCursorPayload(cursor, 'participants', sessionId);
      const joinedAtRaw = typeof payload.joinedAt === 'string' ? payload.joinedAt : '';
      const id = typeof payload.id === 'string' ? payload.id : '';
      const joinedAt = new Date(joinedAtRaw);
      if (!joinedAtRaw || !id || Number.isNaN(joinedAt.getTime())) {
        throw new Error('invalid participant cursor fields');
      }
      return { joinedAt, id };
    } catch {
      throw new BadRequestException('The participant cursor is invalid.');
    }
  }

  private encodeReactionCursor(sessionId: string, sequence: number): string {
    return this.signCursorPayload({ collection: 'reactions', sessionId, sequence });
  }

  private decodeReactionCursor(cursor: string, sessionId: string): { sequence: number } {
    try {
      const payload = this.verifyCursorPayload(cursor, 'reactions', sessionId);
      const seq = payload.sequence;
      if (typeof seq !== 'number' || !Number.isInteger(seq) || seq < 0) {
        throw new Error('invalid reaction cursor sequence');
      }
      return { sequence: seq };
    } catch {
      throw new BadRequestException('The reaction cursor is invalid.');
    }
  }
}
