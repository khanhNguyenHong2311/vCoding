import axios from 'axios';

export type JoinSessionPayload = {
  displayName: string;
  microphoneEnabled: boolean;
  cameraEnabled: boolean;
  microphoneDeviceId: string | null;
  cameraDeviceId: string | null;
  speakerDeviceId: string | null;
  virtualBackgroundId: string | null;
};

export type JoinedParticipant = {
  id: string;
  sessionId: string;
  principalId: string;
  userId: string;
  displayName: string;
  role: string;
  status: string;
  microphoneEnabled: boolean;
  cameraEnabled: boolean;
  version: number;
};

export type SessionSummary = {
  id: string;
  kind: string;
  status: string;
  designatedHostPrincipalId: string;
  hostParticipantId: string | null;
  spotlightedParticipantId: string | null;
  version: number;
  participantCount?: number;
};

export type LiveStreamRepresentation = {
  id: string;
  sessionId: string;
  status: 'READY' | 'STARTING' | 'LIVE' | 'ENDED' | string;
  version: number;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string | null;
};

export type ViewPreference = {
  participantId: string;
  layout: 'EQUAL_PROMINENCE' | 'SIDEBAR' | 'PRESENTER' | string;
  focusedParticipantId: string | null;
  sidePanel: 'CHAT' | 'PARTICIPANTS' | 'SETTINGS' | null;
  pictureInPicture: boolean;
  updatedAt: string | null;
};

export type JoinSessionResponse = {
  success: true;
  message: string;
  data: {
    participant: JoinedParticipant;
    session: SessionSummary;
    stream: LiveStreamRepresentation | null;
    media: Record<string, unknown>;
    view: ViewPreference;
  };
};

export type SessionStateResponse = {
  success: true;
  message: string;
  data: {
    session: SessionSummary;
    selfParticipant: JoinedParticipant;
    stream: LiveStreamRepresentation | null;
    recording: Record<string, unknown> | null;
    share: Record<string, unknown> | null;
    media: Record<string, unknown> | null;
    view: ViewPreference | null;
    stageRequests: unknown[];
    reactions: ReactionEvent[];
    nextReactionCursor: string;
  };
};

export type ReactionCode = 'LIKE' | 'CLAP' | 'HEART' | 'CELEBRATE' | 'HAND' | 'SURPRISE';

export type ReactionEvent = {
  id: string;
  sessionId: string;
  participantId: string;
  reaction: ReactionCode;
  createdAt: string | null;
  sequence: number;
};

export type ParticipantPageResponse = {
  success: true;
  message: string;
  data: {
    items: JoinedParticipant[];
    nextCursor: string | null;
  };
};

export type ChatMessage = {
  id: string;
  sessionId: string;
  senderParticipantId: string;
  body: string;
  sentAt: string | null;
  sequence: number;
};

export type ChatMessagePageResponse = {
  success: true;
  message: string;
  data: { items: ChatMessage[]; nextCursor: string | null };
};

export type BootstrapSessionResponse = {
  success: true;
  data: {
    sessionId: string;
    token: string;
    principalId: string;
    userId: string;
    kind: string;
    status: string;
    expectedRole: string;
  };
};

const rawBase = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';
const client = axios.create({
  baseURL: rawBase.replace(/\/api\/?$/, ''),
});

export async function bootstrapDemoSession(options?: {
  kind?: 'VIDEO_CONFERENCE' | 'LIVE_STREAM';
  asRole?: 'HOST' | 'PARTICIPANT';
  status?: 'LOBBY' | 'ENDED';
}): Promise<BootstrapSessionResponse> {
  const response = await client.post<BootstrapSessionResponse>('/api/v1/sessions/bootstrap', options ?? {});
  return response.data;
}

export async function joinSession(
  sessionId: string,
  payload: JoinSessionPayload,
  token: string,
  idempotencyKey: string,
): Promise<JoinSessionResponse> {
  const response = await client.post<JoinSessionResponse>(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}/participants`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
    },
  );
  return response.data;
}

export async function readSessionState(sessionId: string, token: string): Promise<SessionStateResponse> {
  const response = await client.get<SessionStateResponse>(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}/state`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    },
  );
  return response.data;
}

export type PreferencePatch = Partial<{
  microphoneDeviceId: string | null;
  cameraDeviceId: string | null;
  speakerDeviceId: string | null;
  virtualBackgroundId: string | null;
  layout: 'EQUAL_PROMINENCE' | 'SIDEBAR' | 'PRESENTER';
  focusedParticipantId: string | null;
  sidePanel: 'CHAT' | 'PARTICIPANTS' | 'SETTINGS' | null;
  pictureInPicture: boolean;
}>;

export async function updateSessionPreferences(
  sessionId: string,
  participantId: string,
  token: string,
  patch: PreferencePatch,
  idempotencyKey: string,
): Promise<{ success: true; message: string; data: { media: Record<string, unknown>; view: ViewPreference; sessionVersion: number } }> {
  const response = await client.patch(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}/participants/${encodeURIComponent(participantId)}/preferences`,
    patch,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
    },
  );
  return response.data;
}

export async function startLiveStream(
  sessionId: string,
  token: string,
  expectedVersion: number,
  idempotencyKey: string,
): Promise<{ success: true; message: string; data: { stream: LiveStreamRepresentation; session: SessionSummary } }> {
  const response = await client.post<{ success: true; message: string; data: { stream: LiveStreamRepresentation; session: SessionSummary } }>(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}/live-stream/commands`,
    { action: 'START', expectedVersion },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
    },
  );
  return response.data;
}

export async function createReaction(
  sessionId: string,
  token: string,
  reaction: ReactionCode,
  idempotencyKey: string,
): Promise<{ success: true; message: string; data: { reaction: ReactionEvent } }> {
  const response = await client.post<{ success: true; message: string; data: { reaction: ReactionEvent } }>(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}/reactions`,
    { reaction },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
    },
  );
  return response.data;
}

export async function listSessionParticipants(
  sessionId: string,
  token: string,
  cursor?: string,
  signal?: AbortSignal,
): Promise<ParticipantPageResponse> {
  const response = await client.get<ParticipantPageResponse>(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}/participants`,
    {
      params: { pageSize: 50, ...(cursor ? { cursor } : {}) },
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal,
    },
  );
  return response.data;
}

export async function listChatMessages(
  sessionId: string,
  token: string,
  cursor?: string,
  signal?: AbortSignal,
): Promise<ChatMessagePageResponse> {
  const response = await client.get<ChatMessagePageResponse>(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}/chat/messages`,
    {
      params: { pageSize: 50, ...(cursor ? { cursor } : {}) },
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal,
    },
  );
  return response.data;
}

export async function createChatMessage(
  sessionId: string,
  token: string,
  body: string,
  idempotencyKey: string,
): Promise<{ success: true; message: string; data: { message: ChatMessage } }> {
  const response = await client.post<{ success: true; message: string; data: { message: ChatMessage } }>(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}/chat/messages`,
    body,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
    },
  );
  return response.data;
}
