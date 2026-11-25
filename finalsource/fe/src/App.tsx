import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import {
  bootstrapDemoSession,
  createReaction,
  createChatMessage,
  joinSession,
  listChatMessages,
  listSessionParticipants,
  readSessionState,
  startLiveStream,
  updateSessionPreferences,
  type JoinedParticipant,
  type ChatMessage,
  type SessionSummary,
  type ReactionCode,
  type ReactionEvent,
  type LiveStreamRepresentation,
  type ViewPreference,
} from './api/sessions';

type ParticipantRole = 'HOST' | 'BROADCASTER' | 'VIEWER' | 'STAGE_PARTICIPANT';
type SessionKind = 'VIDEO_CONFERENCE' | 'LIVE_STREAM';
type PermissionStatus = 'UNKNOWN' | 'GRANTED' | 'DENIED';

export type PreviewCommand = {
  participantKey: string;
  role: ParticipantRole;
  displayName: string;
  requestCamera: boolean;
  requestMicrophone: boolean;
};

export type PreviewState = {
  participantKey: string;
  cameraPermission: PermissionStatus;
  microphonePermission: PermissionStatus;
  cameraAvailable: boolean;
  microphoneAvailable: boolean;
  cameraEnabled: boolean;
  microphoneEnabled: boolean;
  isReadyToJoin: boolean;
};

type JoinedSessionView = {
  sessionId: string;
  token: string;
  participant: JoinedParticipant;
  session: SessionSummary;
  participantCount: number;
  stream: LiveStreamRepresentation | null;
  view: ViewPreference | null;
};

const REACTIONS: Array<{ code: ReactionCode; emoji: string; label: string }> = [
  { code: 'LIKE', emoji: '👍', label: 'Thumbs up' },
  { code: 'CLAP', emoji: '👏', label: 'Applause' },
  { code: 'HEART', emoji: '❤️', label: 'Heart' },
  { code: 'CELEBRATE', emoji: '🎉', label: 'Celebration' },
  { code: 'HAND', emoji: '✋', label: 'Raised hand' },
  { code: 'SURPRISE', emoji: '😮', label: 'Surprise' },
];

const ROLES: ParticipantRole[] = ['HOST', 'BROADCASTER', 'VIEWER', 'STAGE_PARTICIPANT'];

function getInitialRole(): ParticipantRole {
  if (typeof window === 'undefined') return 'HOST';
  const param = new URLSearchParams(window.location.search).get('role')?.toUpperCase();
  return ROLES.includes(param as ParticipantRole) ? (param as ParticipantRole) : 'HOST';
}

function getInitialKind(): SessionKind {
  if (typeof window === 'undefined') return 'VIDEO_CONFERENCE';
  const param = new URLSearchParams(window.location.search).get('kind')?.toUpperCase();
  return param === 'LIVE_STREAM' ? 'LIVE_STREAM' : 'VIDEO_CONFERENCE';
}

function formatElapsed(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function getQueryCredentials(): { sessionId: string; token: string } {
  if (typeof window === 'undefined') return { sessionId: '', token: '' };
  const params = new URLSearchParams(window.location.search);
  return {
    sessionId: params.get('sessionId')?.trim() ?? '',
    token: params.get('token')?.trim() ?? '',
  };
}

function Icon({
  name,
}: {
  name:
    | 'camera'
    | 'mic'
    | 'mic-off'
    | 'dots'
    | 'arrow'
    | 'close'
    | 'retry'
    | 'record'
    | 'sparkle'
    | 'share'
    | 'hand'
    | 'smile'
    | 'chat'
    | 'send'
    | 'people'
    | 'menu'
    | 'user-plus'
    | 'broadcast'
    | 'link'
    | 'pip'
    | 'fullscreen'
    | 'settings'
    | 'info';
}) {
  const paths = {
    camera: (
      <>
        <rect x="2" y="5" width="13" height="10" rx="2" />
        <path d="m15 8 7-3v14l-7-3" />
      </>
    ),
    mic: (
      <>
        <rect x="8" y="2" width="8" height="13" rx="4" />
        <path d="M4 11a8 8 0 0 0 16 0M12 19v3M8 22h8" />
      </>
    ),
    'mic-off': (
      <>
        <path d="m2 2 20 20" />
        <path d="M16 11.5V6a4 4 0 0 0-7.7-1.5M8 8v3a4 4 0 0 0 6.8 2.8" />
        <path d="M4 11a8 8 0 0 0 13.7 5.6M19.8 13.5A8 8 0 0 0 20 11M12 19v3M8 22h8" />
      </>
    ),
    dots: (
      <>
        <circle cx="12" cy="5" r="1.5" fill="currentColor" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        <circle cx="12" cy="19" r="1.5" fill="currentColor" />
      </>
    ),
    arrow: <path d="M5 12h14M11 6l-6 6 6 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    retry: (
      <>
        <path d="M20 11a8 8 0 1 0 1 5" />
        <path d="M20 5v6h-6" />
      </>
    ),
    record: (
      <>
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" fill="currentColor" />
      </>
    ),
    sparkle: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
        <path d="m17 5 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2z" />
      </>
    ),
    share: (
      <>
        <rect x="3" y="4" width="18" height="14" rx="2" />
        <path d="M12 14V8M9 11l3-3 3 3" />
      </>
    ),
    hand: <path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5a1.5 1.5 0 0 1 3 0V11m0-4.5a1.5 1.5 0 0 1 3 0V14a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-3a1.5 1.5 0 0 1 3 0" />,
    smile: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
        <circle cx="9" cy="10" r="1" fill="currentColor" />
        <circle cx="15" cy="10" r="1" fill="currentColor" />
      </>
    ),
    chat: <path d="M4 5h16v11H8l-4 4V5z" />,
    send: <path d="m4 4 17 8-17 8 3-8-3-8zm3 8h14" />,
    people: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
        <circle cx="16" cy="9" r="2.2" />
        <path d="M16 14c2.4 0 4.5 1.4 5 3.8" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    'user-plus': (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 19c0-3 2.7-5 6-5s6 2 6 5" />
        <path d="M18 7v6M15 10h6" />
      </>
    ),
    broadcast: (
      <>
        <circle cx="12" cy="12" r="2" fill="currentColor" />
        <path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9.2 9.2 0 0 0 0 13M18.5 5.5a9.2 9.2 0 0 1 0 13" />
      </>
    ),
    link: (
      <>
        <path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.1 1" />
        <path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.1-1" />
      </>
    ),
    pip: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <rect x="12" y="11" width="7" height="5" rx="1" fill="currentColor" />
      </>
    ),
    fullscreen: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 10v6M12 7h.01" />
      </>
    ),
  }[name];
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths}
    </svg>
  );
}

const initialState: PreviewState = {
  participantKey: 'local-preview',
  cameraPermission: 'UNKNOWN',
  microphonePermission: 'UNKNOWN',
  cameraAvailable: true,
  microphoneAvailable: true,
  cameraEnabled: false,
  microphoneEnabled: false,
  isReadyToJoin: false,
};

function stopStreamTracks(stream: MediaStream | null, kind?: 'video' | 'audio') {
  if (!stream) return;
  const tracks =
    kind === 'video'
      ? stream.getVideoTracks()
      : kind === 'audio'
        ? stream.getAudioTracks()
        : stream.getTracks();
  tracks.forEach((track) => {
    track.stop();
    stream.removeTrack(track);
  });
}

function extractApiError(err: unknown, fallback = 'The session could not be joined.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string | string[] } | undefined;
    if (Array.isArray(data?.message)) {
      return data.message.join(' ');
    }
    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message;
    }
  }
  return fallback;
}

export default function App() {
  const [displayName, setDisplayName] = useState('');
  const [role] = useState<ParticipantRole>(getInitialRole);
  const [sessionKind, setSessionKind] = useState<SessionKind>(getInitialKind);
  const [preview, setPreview] = useState<PreviewState>(initialState);
  const [pending, setPending] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [error, setError] = useState('');
  const [mediaErrorName, setMediaErrorName] = useState('');
  const [joinedSession, setJoinedSession] = useState<JoinedSessionView | null>(null);
  const [showJoinToast, setShowJoinToast] = useState(true);
  const [participantsOpen, setParticipantsOpen] = useState(false);
  const [participants, setParticipants] = useState<JoinedParticipant[]>([]);
  const [participantsCursor, setParticipantsCursor] = useState<string | null>(null);
  const [participantsLoading, setParticipantsLoading] = useState(false);
  const [participantsError, setParticipantsError] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatCursor, setChatCursor] = useState<string | null>(null);
  const [chatDraft, setChatDraft] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const [reactionOpen, setReactionOpen] = useState(false);
  const [reactionEvents, setReactionEvents] = useState<ReactionEvent[]>([]);
  const [reactionSending, setReactionSending] = useState(false);
  const [reactionError, setReactionError] = useState('');
  const [streamCommandPending, setStreamCommandPending] = useState(false);
  const [streamCommandError, setStreamCommandError] = useState('');
  const [sessionMenuOpen, setSessionMenuOpen] = useState(false);
  const [menuNotice, setMenuNotice] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [viewPreference, setViewPreference] = useState<ViewPreference | null>(null);
  const [viewPreferencePending, setViewPreferencePending] = useState(false);
  const [liveSeconds, setLiveSeconds] = useState(0);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const bootstrapRef = useRef<{ sessionId: string; token: string } | null>(null);
  const idempotencyRef = useRef<{ signature: string; key: string } | null>(null);

  const initials = useMemo(() => {
    const baseName = joinedSession ? joinedSession.participant.displayName : displayName;
    const value = baseName.trim() || 'KA';
    return value
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [displayName, joinedSession]);

  const refreshAvailability = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const hasCam = devices.some((d) => d.kind === 'videoinput');
      const hasMic = devices.some((d) => d.kind === 'audioinput');
      setPreview((current) => ({
        ...current,
        cameraAvailable: hasCam,
        microphoneAvailable: hasMic,
      }));
    } catch {
      // Leave default availability on enumeration error.
    }
  }, []);

  const activeCameraOn = joinedSession ? joinedSession.participant.cameraEnabled : preview.cameraEnabled;

  const syncVideoElement = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = activeCameraOn ? streamRef.current : null;
    }
  }, [activeCameraOn, joinedSession]);

  useEffect(() => {
    syncVideoElement();
  }, [syncVideoElement]);

  useEffect(() => {
    void refreshAvailability();
    return () => {
      stopStreamTracks(streamRef.current);
      streamRef.current = null;
    };
  }, [refreshAvailability]);

  const acquireMedia = async (wantCamera: boolean, wantMic: boolean) => {
    if (!wantCamera && !wantMic) return null;
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Media devices are unavailable.');
    }
    const acquired = await navigator.mediaDevices.getUserMedia({ video: wantCamera, audio: wantMic });
    if (!streamRef.current) {
      streamRef.current = new MediaStream();
    }
    if (wantCamera) {
      stopStreamTracks(streamRef.current, 'video');
      acquired.getVideoTracks().forEach((track) => streamRef.current?.addTrack(track));
    }
    if (wantMic) {
      stopStreamTracks(streamRef.current, 'audio');
      acquired.getAudioTracks().forEach((track) => streamRef.current?.addTrack(track));
    }
    if (videoRef.current && (wantCamera || activeCameraOn)) {
      videoRef.current.srcObject = streamRef.current;
    }
    return acquired;
  };

  const updateName = (value: string) => {
    setDisplayName(value);
    const trimmed = value.trim();
    setPreview((current) => ({ ...current, isReadyToJoin: trimmed.length > 0 && trimmed.length <= 50 }));
    if (trimmed.length <= 50) setError('');
  };

  const requestPermissions = async () => {
    const trimmed = displayName.trim();
    if (!trimmed || trimmed.length > 50) {
      setError('Enter a name between 1 and 50 characters.');
      return;
    }
    if (pending) return;
    if (role === 'VIEWER') {
      stopStreamTracks(streamRef.current);
      setPreview((current) => ({ ...current, cameraEnabled: false, microphoneEnabled: false }));
      setDialog(false);
      return;
    }

    const requestCamera = preview.cameraAvailable && preview.cameraPermission !== 'GRANTED';
    const requestMicrophone = preview.microphoneAvailable && preview.microphonePermission !== 'GRANTED';
    setError('');

    if (!requestCamera && !requestMicrophone) {
      setDialog(false);
      return;
    }

    setPending(true);
    setMediaErrorName('');
    const isPermissionError = (err: unknown) =>
      err instanceof DOMException &&
      (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError' || err.name === 'SecurityError');
    const isMissingDevice = (err: unknown) =>
      err instanceof DOMException && (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError');

    try {
      await acquireMedia(requestCamera, requestMicrophone);
      setPreview((current) => ({
        ...current,
        participantKey: current.participantKey,
        cameraPermission: requestCamera ? 'GRANTED' : current.cameraPermission,
        microphonePermission: requestMicrophone ? 'GRANTED' : current.microphonePermission,
        cameraEnabled: requestCamera ? current.cameraAvailable : current.cameraEnabled,
        microphoneEnabled: requestMicrophone ? current.microphoneAvailable : current.microphoneEnabled,
      }));
      setDialog(false);
    } catch (err) {
      if (isPermissionError(err)) {
        const errName = err instanceof DOMException ? err.name : 'PermissionDenied';
        setMediaErrorName(errName);
        setPreview((current) => ({
          ...current,
          cameraPermission: requestCamera ? 'DENIED' : current.cameraPermission,
          microphonePermission: requestMicrophone ? 'DENIED' : current.microphonePermission,
          cameraEnabled: false,
          microphoneEnabled: false,
        }));
        setDialog(true);
      } else {
        let camGranted = !requestCamera;
        let micGranted = !requestMicrophone;
        let camDenied = false;
        let micDenied = false;
        let camMissing = false;
        let micMissing = false;
        let hardwareErr = err instanceof DOMException ? err.name : 'MediaError';

        if (requestCamera) {
          try {
            await acquireMedia(true, false);
            camGranted = true;
          } catch (camErr) {
            if (isPermissionError(camErr)) camDenied = true;
            else if (isMissingDevice(camErr)) camMissing = true;
            else hardwareErr = camErr instanceof DOMException ? camErr.name : hardwareErr;
          }
        }
        if (requestMicrophone) {
          try {
            await acquireMedia(false, true);
            micGranted = true;
          } catch (micErr) {
            if (isPermissionError(micErr)) micDenied = true;
            else if (isMissingDevice(micErr)) micMissing = true;
            else hardwareErr = micErr instanceof DOMException ? micErr.name : hardwareErr;
          }
        }

        setPreview((current) => ({
          ...current,
          cameraAvailable: camMissing ? false : current.cameraAvailable,
          microphoneAvailable: micMissing ? false : current.microphoneAvailable,
          cameraPermission: camDenied ? 'DENIED' : requestCamera && camGranted ? 'GRANTED' : current.cameraPermission,
          microphonePermission: micDenied
            ? 'DENIED'
            : requestMicrophone && micGranted
              ? 'GRANTED'
              : current.microphonePermission,
          cameraEnabled: requestCamera ? camGranted && !camMissing : current.cameraEnabled,
          microphoneEnabled: requestMicrophone ? micGranted && !micMissing : current.microphoneEnabled,
        }));

        if (camDenied || micDenied) {
          setMediaErrorName('NotAllowedError');
          setDialog(true);
        } else if ((requestCamera && !camGranted) || (requestMicrophone && !micGranted)) {
          setMediaErrorName(hardwareErr);
          setError('Camera or microphone is unavailable or in use by another app.');
        }
      }
    } finally {
      setPending(false);
    }
  };

  const resolveJoinCredentials = async (): Promise<{ sessionId: string; token: string }> => {
    const query = getQueryCredentials();
    if (query.sessionId || query.token) {
      return query;
    }
    if (bootstrapRef.current) {
      return bootstrapRef.current;
    }
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
    const kind =
      sessionKind === 'LIVE_STREAM' ||
      params.get('kind')?.toUpperCase() === 'LIVE_STREAM' ||
      role === 'VIEWER'
        ? 'LIVE_STREAM'
        : 'VIDEO_CONFERENCE';
    const asRole = params.get('as')?.toUpperCase() === 'PARTICIPANT' || role === 'VIEWER' || role === 'BROADCASTER' ? 'PARTICIPANT' : 'HOST';
    const status = params.get('ended') === '1' ? 'ENDED' : 'LOBBY';
    const boot = await bootstrapDemoSession({ kind, asRole, status });
    bootstrapRef.current = { sessionId: boot.data.sessionId, token: boot.data.token };
    return bootstrapRef.current;
  };

  const submitJoin = async () => {
    const trimmed = displayName.trim();
    if (!trimmed || trimmed.length > 50) {
      setError('Enter a name between 1 and 50 characters.');
      return;
    }
    if (pending || joinedSession) return;
    setPending(true);
    setError('');
    try {
      const { sessionId, token } = await resolveJoinCredentials();
      const payload = {
        displayName: trimmed,
        microphoneEnabled: preview.microphoneEnabled,
        cameraEnabled: preview.cameraEnabled,
        microphoneDeviceId: null,
        cameraDeviceId: null,
        speakerDeviceId: null,
        virtualBackgroundId: null,
      };
      const signature = JSON.stringify({ sessionId, ...payload });
      if (!idempotencyRef.current || idempotencyRef.current.signature !== signature) {
        idempotencyRef.current = { signature, key: crypto.randomUUID() };
      }

      const joinResult = await joinSession(sessionId, payload, token, idempotencyRef.current.key);
      const stateResult = await readSessionState(sessionId, token);
      const selfParticipant = stateResult.data.selfParticipant ?? joinResult.data.participant;
      const sessionSummary = stateResult.data.session ?? joinResult.data.session;

      if (!selfParticipant.cameraEnabled) {
        stopStreamTracks(streamRef.current, 'video');
      }
      if (!selfParticipant.microphoneEnabled) {
        streamRef.current?.getAudioTracks().forEach((track) => {
          track.enabled = false;
        });
      }

      setPreview((current) => ({
        ...current,
        cameraEnabled: selfParticipant.cameraEnabled,
        microphoneEnabled: selfParticipant.microphoneEnabled,
      }));
      setShowJoinToast(true);
      setReactionEvents(stateResult.data.reactions);
      setJoinedSession({
        sessionId,
        token,
        participant: selfParticipant,
        session: sessionSummary,
        participantCount: sessionSummary.participantCount ?? 1,
        stream: stateResult.data.stream ?? joinResult.data.stream,
        view: stateResult.data.view ?? joinResult.data.view,
      });
      setViewPreference(stateResult.data.view ?? joinResult.data.view);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setPending(false);
    }
  };

  const updateViewPreferences = async (patch: Parameters<typeof updateSessionPreferences>[3]) => {
    if (!joinedSession || viewPreferencePending) return;
    if (patch.layout && !['EQUAL_PROMINENCE', 'SIDEBAR', 'PRESENTER'].includes(patch.layout)) return;
    if (patch.sidePanel !== undefined && patch.sidePanel !== null && !['CHAT', 'PARTICIPANTS', 'SETTINGS'].includes(patch.sidePanel)) return;
    const previous = viewPreference;
    setViewPreferencePending(true);
    setMenuNotice('');
    try {
      const result = await updateSessionPreferences(
        joinedSession.sessionId,
        joinedSession.participant.id,
        joinedSession.token,
        patch,
        crypto.randomUUID(),
      );
      setViewPreference(result.data.view);
      setJoinedSession((current) => current ? { ...current, view: result.data.view } : current);
      if (result.data.view.pictureInPicture) {
        setChatOpen(false);
        setParticipantsOpen(false);
        setSettingsOpen(false);
      } else if (patch.sidePanel !== undefined) {
        const nextPanel = result.data.view.sidePanel;
        setChatOpen(nextPanel === 'CHAT');
        setParticipantsOpen(nextPanel === 'PARTICIPANTS');
        setSettingsOpen(nextPanel === 'SETTINGS');
        if (nextPanel === 'CHAT' && chatMessages.length === 0 && !chatError) void loadChat();
        if (nextPanel === 'PARTICIPANTS' && participants.length === 0 && !participantsError) void loadParticipants();
      }
      if (patch.sidePanel !== undefined || patch.pictureInPicture !== undefined) {
        setSessionMenuOpen(false);
      }
    } catch (err) {
      setViewPreference(previous);
      setMenuNotice(extractApiError(err, 'Session preferences could not be updated.'));
      if (axios.isAxiosError(err) && [401, 403, 409].includes(err.response?.status ?? 0)) {
        try {
          const refreshed = await readSessionState(joinedSession.sessionId, joinedSession.token);
          setViewPreference(refreshed.data.view);
          setJoinedSession((current) => current ? { ...current, view: refreshed.data.view } : current);
        } catch {
          // Keep the failure state visible.
        }
      }
    } finally {
      setViewPreferencePending(false);
    }
  };

  const startLiveStreamCommand = async () => {
    if (!joinedSession || streamCommandPending) return;
    const { sessionId, token, participant, session, stream } = joinedSession;
    if (
      participant.role !== 'HOST' ||
      session.kind !== 'LIVE_STREAM' ||
      session.status !== 'LIVE' ||
      !stream ||
      stream.status !== 'READY' ||
      !Number.isInteger(stream.version)
    ) {
      setStreamCommandError('The live stream is not ready to start.');
      return;
    }

    setStreamCommandPending(true);
    setStreamCommandError('');
    try {
      const result = await startLiveStream(sessionId, token, stream.version, crypto.randomUUID());
      setJoinedSession((current) =>
        current
          ? { ...current, session: result.data.session, stream: result.data.stream }
          : current,
      );
      const refreshed = await readSessionState(sessionId, token);
      setJoinedSession((current) =>
        current
          ? {
              ...current,
              session: refreshed.data.session,
              participant: refreshed.data.selfParticipant,
              stream: refreshed.data.stream,
              view: refreshed.data.view,
            }
          : current,
      );
    } catch (err) {
      setStreamCommandError(extractApiError(err, 'The live stream could not be started.'));
      try {
        const refreshed = await readSessionState(sessionId, token);
        setJoinedSession((current) =>
          current
            ? { ...current, session: refreshed.data.session, stream: refreshed.data.stream, view: refreshed.data.view }
            : current,
        );
      } catch {
        // Keep the technical failure visible and the broadcaster interface available.
      }
    } finally {
      setStreamCommandPending(false);
    }
  };

  useEffect(() => {
    if (!joinedSession || joinedSession.stream?.status !== 'STARTING') return;
    let active = true;
    let attempts = 0;
    const poll = async () => {
      if (!active || attempts >= 20) return;
      attempts += 1;
      try {
        const refreshed = await readSessionState(joinedSession.sessionId, joinedSession.token);
        if (!active) return;
        setJoinedSession((current) =>
          current
            ? {
                ...current,
                session: refreshed.data.session,
                participant: refreshed.data.selfParticipant,
                stream: refreshed.data.stream,
                view: refreshed.data.view,
              }
            : current,
        );
        setViewPreference(refreshed.data.view);
      } catch {
        // Ignore transient poll errors while waiting for provider completion.
      }
    };
    const timer = window.setInterval(() => void poll(), 500);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [joinedSession?.sessionId, joinedSession?.token, joinedSession?.stream?.status]);

  useEffect(() => {
    const startedAt = joinedSession?.stream?.startedAt;
    if (joinedSession?.stream?.status !== 'LIVE' || !startedAt) {
      setLiveSeconds(0);
      return;
    }
    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000);
      setLiveSeconds(Math.max(0, elapsed));
    };
    updateTimer();
    const timer = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(timer);
  }, [joinedSession?.stream?.status, joinedSession?.stream?.startedAt]);

  useEffect(() => {
    if (!sessionMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSessionMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sessionMenuOpen]);

  const copyStreamLink = async () => {
    if (!joinedSession || typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('sessionId', joinedSession.sessionId);
    url.searchParams.set('kind', joinedSession.session.kind);
    try {
      await navigator.clipboard?.writeText(url.toString());
      setMenuNotice('Session link copied to clipboard.');
    } catch {
      setMenuNotice('Stream link ready to share.');
    }
    setSessionMenuOpen(false);
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      setMenuNotice('Fullscreen mode was declined by the browser.');
    }
    setSessionMenuOpen(false);
  };

  const togglePip = async () => {
    if (!joinedSession || !viewPreference) return;
    const nextPip = !Boolean(viewPreference.pictureInPicture);
    await updateViewPreferences({ pictureInPicture: nextPip });
    try {
      if (!nextPip && document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (nextPip && videoRef.current && typeof videoRef.current.requestPictureInPicture === 'function' && videoRef.current.readyState >= 1) {
        await videoRef.current.requestPictureInPicture();
      }
    } catch {
      // In-app Picture-in-Picture mini-view remains active even when browser native PiP is unsupported.
    }
    setSessionMenuOpen(false);
  };

  const loadParticipants = useCallback(async (cursor?: string) => {
    if (!joinedSession?.sessionId || !joinedSession.token || participantsLoading) return;
    setParticipantsLoading(true);
    setParticipantsError('');
    try {
      const result = await listSessionParticipants(joinedSession.sessionId, joinedSession.token, cursor);
      setParticipants((current) => {
        const merged = cursor ? [...current, ...result.data.items] : result.data.items;
        return Array.from(new Map(merged.map((participant) => [participant.id, participant])).values());
      });
      setParticipantsCursor(result.data.nextCursor);
    } catch (err) {
      setParticipantsError(extractApiError(err) || 'Participants are unavailable right now.');
    } finally {
      setParticipantsLoading(false);
    }
  }, [joinedSession, participantsLoading]);

  const openParticipants = () => {
    if (!joinedSession || participantsLoading) return;
    setParticipantsOpen(true);
    if (participants.length === 0 && !participantsError) void loadParticipants();
  };

  const closeParticipants = () => setParticipantsOpen(false);

  const loadChat = useCallback(async (cursor?: string) => {
    if (!joinedSession?.sessionId || !joinedSession.token || chatLoading) return;
    setChatLoading(true);
    setChatError('');
    try {
      const result = await listChatMessages(joinedSession.sessionId, joinedSession.token, cursor);
      setChatMessages((current) => {
        const merged = cursor ? [...current, ...result.data.items] : result.data.items;
        return Array.from(new Map(merged.map((message) => [message.id, message])).values()).sort((a, b) => a.sequence - b.sequence);
      });
      setChatCursor(result.data.nextCursor);
    } catch (err) {
      setChatError(extractApiError(err) || 'Chat is unavailable right now.');
    } finally {
      setChatLoading(false);
    }
  }, [joinedSession, chatLoading]);

  const openChat = () => {
    if (!joinedSession || chatOpen) return;
    setChatOpen(true);
    if (chatMessages.length === 0 && !chatError) void loadChat();
  };

  const sendReaction = async (reaction: ReactionCode) => {
    if (!joinedSession || reactionSending) return;
    if (!REACTIONS.some((option) => option.code === reaction)) {
      setReactionError('Choose a valid reaction.');
      return;
    }
    setReactionSending(true);
    setReactionError('');
    try {
      const result = await createReaction(joinedSession.sessionId, joinedSession.token, reaction, crypto.randomUUID());
      setReactionEvents((current) => [...current.filter((event) => event.id !== result.data.reaction.id), result.data.reaction].sort((a, b) => a.sequence - b.sequence));
      setReactionOpen(false);
    } catch (err) {
      setReactionError(extractApiError(err) || 'The reaction could not be sent.');
    } finally {
      setReactionSending(false);
    }
  };

  const sendChatMessage = async () => {
    if (!joinedSession || chatSending) return;
    const trimmed = chatDraft.trim();
    if (!trimmed || trimmed.length > 1000) {
      setChatError('Message must contain 1 to 1000 characters.');
      return;
    }
    setChatSending(true);
    setChatError('');
    try {
      const result = await createChatMessage(joinedSession.sessionId, joinedSession.token, trimmed, crypto.randomUUID());
      setChatMessages((current) => [...current, result.data.message].sort((a, b) => a.sequence - b.sequence));
      setChatDraft('');
    } catch (err) {
      setChatError(extractApiError(err) || 'The message could not be sent.');
    } finally {
      setChatSending(false);
    }
  };

  useEffect(() => {
    if (chatOpen) chatEndRef.current?.scrollIntoView({ block: 'nearest' });
  }, [chatOpen, chatMessages]);

  const toggle = async (kind: 'camera' | 'microphone') => {
    const currentRole = joinedSession ? joinedSession.participant.role : role;
    if (pending || currentRole === 'VIEWER') return;

    const currentCam = joinedSession ? joinedSession.participant.cameraEnabled : preview.cameraEnabled;
    const currentMic = joinedSession ? joinedSession.participant.microphoneEnabled : preview.microphoneEnabled;

    if (kind === 'camera') {
      if (preview.cameraPermission !== 'GRANTED') {
        if (!preview.cameraAvailable) return;
        setPending(true);
        try {
          await acquireMedia(true, false);
          setPreview((current) => ({
            ...current,
            cameraPermission: 'GRANTED',
            cameraEnabled: current.cameraAvailable,
          }));
          if (joinedSession) {
            setJoinedSession((curr) =>
              curr ? { ...curr, participant: { ...curr.participant, cameraEnabled: true } } : curr,
            );
          }
          setDialog(false);
        } catch {
          setPreview((current) => ({
            ...current,
            cameraPermission: 'DENIED',
            cameraEnabled: false,
          }));
          setDialog(true);
        } finally {
          setPending(false);
        }
        return;
      }

      if (currentCam) {
        stopStreamTracks(streamRef.current, 'video');
        setPreview((current) => ({ ...current, cameraEnabled: false }));
        if (joinedSession) {
          setJoinedSession((curr) =>
            curr ? { ...curr, participant: { ...curr.participant, cameraEnabled: false } } : curr,
          );
        }
      } else if (preview.cameraAvailable) {
        setPending(true);
        try {
          await acquireMedia(true, false);
          setPreview((current) => ({ ...current, cameraEnabled: true }));
          if (joinedSession) {
            setJoinedSession((curr) =>
              curr ? { ...curr, participant: { ...curr.participant, cameraEnabled: true } } : curr,
            );
          }
        } catch {
          setPreview((current) => ({ ...current, cameraPermission: 'DENIED', cameraEnabled: false }));
          setDialog(true);
        } finally {
          setPending(false);
        }
      }
      return;
    }

    if (preview.microphonePermission !== 'GRANTED') {
      if (!preview.microphoneAvailable) return;
      setPending(true);
      try {
        await acquireMedia(false, true);
        setPreview((current) => ({
          ...current,
          microphonePermission: 'GRANTED',
          microphoneEnabled: current.microphoneAvailable,
        }));
        if (joinedSession) {
          setJoinedSession((curr) =>
            curr ? { ...curr, participant: { ...curr.participant, microphoneEnabled: true } } : curr,
          );
        }
        setDialog(false);
      } catch {
        setPreview((current) => ({
          ...current,
          microphonePermission: 'DENIED',
          microphoneEnabled: false,
        }));
        setDialog(true);
      } finally {
        setPending(false);
      }
      return;
    }

    if (currentMic) {
      streamRef.current?.getAudioTracks().forEach((track) => {
        track.enabled = false;
      });
      setPreview((current) => ({ ...current, microphoneEnabled: false }));
      if (joinedSession) {
        setJoinedSession((curr) =>
          curr ? { ...curr, participant: { ...curr.participant, microphoneEnabled: false } } : curr,
        );
      }
    } else if (preview.microphoneAvailable) {
      const existingAudio = streamRef.current?.getAudioTracks() ?? [];
      if (existingAudio.length > 0 && existingAudio[0].readyState === 'live') {
        existingAudio.forEach((track) => {
          track.enabled = true;
        });
        setPreview((current) => ({ ...current, microphoneEnabled: true }));
        if (joinedSession) {
          setJoinedSession((curr) =>
            curr ? { ...curr, participant: { ...curr.participant, microphoneEnabled: true } } : curr,
          );
        }
      } else {
        setPending(true);
        try {
          await acquireMedia(false, true);
          setPreview((current) => ({ ...current, microphoneEnabled: true }));
          if (joinedSession) {
            setJoinedSession((curr) =>
              curr ? { ...curr, participant: { ...curr.participant, microphoneEnabled: true } } : curr,
            );
          }
        } catch {
          setPreview((current) => ({ ...current, microphonePermission: 'DENIED', microphoneEnabled: false }));
          setDialog(true);
        } finally {
          setPending(false);
        }
      }
    }
  };

  if (joinedSession) {
    const p = joinedSession.participant;
    const isViewer = p.role === 'VIEWER';
    return (
      <main className="session-page" aria-label="Active session">
        <header className="session-topbar">
          <div className="brand-mark" aria-label="Video conferencing">
            <span /><span /><span /><span /><span /><span />
          </div>
          <div className="session-topbar-right">
            {joinedSession.session.kind === 'LIVE_STREAM' && joinedSession.stream?.status === 'LIVE' && (
              <div className="live-pill" aria-label="Live stream status">
                <span className="live-dot" />
                <span>LIVE</span>
                <span className="live-timer">{formatElapsed(liveSeconds)}</span>
              </div>
            )}
            <button className="record-pill" type="button">
              <Icon name="record" />
              <span>Record</span>
            </button>
            {joinedSession.session.kind === 'LIVE_STREAM' && !isViewer && joinedSession.stream?.status !== 'LIVE' && (
              <button
                className="go-live-pill"
                type="button"
                onClick={() => void startLiveStreamCommand()}
                disabled={streamCommandPending || joinedSession.stream?.status !== 'READY'}
                aria-busy={streamCommandPending || joinedSession.stream?.status === 'STARTING'}
              >
                {streamCommandPending || joinedSession.stream?.status === 'STARTING' ? (
                  <>
                    <span className="btn-spinner" aria-hidden="true" />
                    <span>Starting…</span>
                  </>
                ) : (
                  <>
                    <Icon name="broadcast" />
                    <span>Go Live</span>
                  </>
                )}
              </button>
            )}
          </div>
        </header>
        {streamCommandError && (
          <div className="stream-command-error" role="alert">
            <span>{streamCommandError}</span>
            <button type="button" className="stream-error-close" aria-label="Dismiss error" onClick={() => setStreamCommandError('')}>
              <Icon name="close" />
            </button>
          </div>
        )}
        {joinedSession.stream?.status === 'STARTING' && !streamCommandError && (
          <div className="stream-command-state" role="status">Starting…</div>
        )}
        {menuNotice && !streamCommandError && (
          <div className="stream-command-state" role="status">
            <span>{menuNotice}</span>
            <button type="button" className="stream-error-close" aria-label="Dismiss status" onClick={() => setMenuNotice('')}>
              <Icon name="close" />
            </button>
          </div>
        )}

        <section
          className={`session-stage layout-${(viewPreference?.layout ?? 'EQUAL_PROMINENCE').toLowerCase()} ${viewPreference?.pictureInPicture ? 'pip-active' : ''} ${(chatOpen || participantsOpen || settingsOpen) ? 'with-side-panel' : ''}`}
          aria-label={viewPreference?.pictureInPicture ? 'Picture-in-Picture view' : 'Participant grid'}
        >
          <div className="session-tile">
            {viewPreference?.pictureInPicture && (
              <div className="pip-badge" role="status">
                <span>Picture-in-Picture</span>
                <button type="button" className="pip-exit-btn" onClick={() => void togglePip()} disabled={viewPreferencePending}>
                  Exit PiP
                </button>
              </div>
            )}
            {p.cameraEnabled ? (
              <video ref={videoRef} autoPlay playsInline muted className="preview-video" />
            ) : (
              <div className="avatar no-video-avatar">{initials}</div>
            )}
            <div
              className={`tile-mic ${p.microphoneEnabled ? '' : 'muted'}`}
              aria-label={p.microphoneEnabled ? 'Microphone unmuted' : 'Microphone muted'}
              data-muted={String(!p.microphoneEnabled)}
            >
              <Icon name={p.microphoneEnabled ? 'mic' : 'mic-off'} />
            </div>
            <div className="tile-name-pill" data-role={p.role}>
              {p.displayName} (You) · {p.role}
            </div>
            <button className="tile-overflow" type="button" aria-label="Participant options">
              <Icon name="dots" />
            </button>
            {reactionEvents.slice(-3).map((event, index) => {
              const option = REACTIONS.find((item) => item.code === event.reaction);
              if (!option) return null;
              return (
                <div className={`reaction-event reaction-event-${index}`} key={event.id}>
                  <span className="reaction-emoji" aria-label={option.label}>{option.emoji}</span>
                  <span className="reaction-name">{event.participantId === p.id ? 'You' : event.participantId}</span>
                </div>
              );
            })}

            {showJoinToast && (
              <div className="join-toast" role="status">
                <Icon name="user-plus" />
                <span>{p.displayName} joined</span>
                <button
                  className="join-toast-close"
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => setShowJoinToast(false)}
                >
                  <Icon name="close" />
                </button>
              </div>
            )}
          </div>
        </section>

        <footer className="session-bottombar">
          <div className="control-group">
            <button
              className={`split-control ${p.microphoneEnabled ? 'active' : ''}`}
              onClick={() => void toggle('microphone')}
              disabled={pending || isViewer}
              aria-label="Toggle microphone"
            >
              <Icon name={p.microphoneEnabled ? 'mic' : 'mic-off'} />
              <span className="split-line" />
              <Icon name="dots" />
            </button>
            <button
              className={`split-control ${p.cameraEnabled ? 'active' : ''}`}
              onClick={() => void toggle('camera')}
              disabled={pending || isViewer}
              aria-label="Toggle camera"
            >
              <Icon name="camera" />
              <span className="split-line" />
              <Icon name="dots" />
            </button>
            <button className="icon-button" type="button" aria-label="Virtual background" disabled={isViewer}>
              <Icon name="sparkle" />
            </button>
          </div>

          <div className="control-group">
            <button className="split-control session-outline" type="button" aria-label="Share screen">
              <Icon name="share" />
              <span className="split-line" />
              <Icon name="dots" />
            </button>
            <button className="icon-button" type="button" aria-label="Raise hand">
              <Icon name="hand" />
            </button>
            <button className={`icon-button ${reactionOpen ? 'active' : ''}`} type="button" aria-label="Send reaction" onClick={() => { setReactionOpen((current) => !current); setReactionError(''); }} aria-expanded={reactionOpen} disabled={reactionSending}>
              <Icon name="smile" />
            </button>
            <button className="leave-control" type="button" aria-label="Leave session">
              <Icon name="arrow" />
              <span className="split-line leave-line" />
              <Icon name="dots" />
            </button>
          </div>

          <div className="control-group">
            <button className="icon-button" type="button" aria-label="Chat" onClick={openChat} aria-expanded={chatOpen}>
              <Icon name="chat" />
            </button>
            <button className="icon-button people-pill" type="button" aria-label="Participants" onClick={openParticipants} aria-expanded={participantsOpen}>
              <Icon name="people" />
              <span>{joinedSession.participantCount}</span>
            </button>
            <button
              className={`icon-button ${sessionMenuOpen ? 'active' : ''}`}
              type="button"
              aria-label="Session menu"
              aria-expanded={sessionMenuOpen}
              aria-haspopup="menu"
              onClick={() => {
                setReactionOpen(false);
                setSessionMenuOpen((current) => !current);
              }}
            >
              <Icon name="menu" />
            </button>
          </div>
        </footer>
        {sessionMenuOpen && (
          <aside className="session-menu-popover" role="menu" aria-label="Broadcaster session menu">
            {joinedSession.session.kind === 'LIVE_STREAM' && !isViewer && joinedSession.stream?.status === 'READY' && (
              <button
                type="button"
                role="menuitem"
                className="session-menu-item session-menu-primary"
                onClick={() => {
                  setSessionMenuOpen(false);
                  void startLiveStreamCommand();
                }}
                disabled={streamCommandPending}
              >
                <Icon name="broadcast" />
                <span>Go Live</span>
              </button>
            )}
            <div className="session-menu-section" role="group" aria-label="Layout">
              <span className="session-menu-label">Layout</span>
              {(['EQUAL_PROMINENCE', 'SIDEBAR', 'PRESENTER'] as const).map((layout) => (
                <button
                  key={layout}
                  type="button"
                  role="menuitemradio"
                  aria-checked={viewPreference?.layout === layout}
                  className={`session-menu-item ${viewPreference?.layout === layout ? 'active' : ''}`}
                  onClick={() => void updateViewPreferences({ layout })}
                  disabled={viewPreferencePending}
                >
                  <span>{layout === 'EQUAL_PROMINENCE' ? 'Equal prominence' : layout === 'SIDEBAR' ? 'Sidebar' : 'Presenter'}</span>
                </button>
              ))}
            </div>
            <div className="session-menu-section" role="group" aria-label="Side panel">
              <span className="session-menu-label">Side panel</span>
              {(['CHAT', 'PARTICIPANTS', 'SETTINGS'] as const).map((sidePanel) => (
                <button
                  key={sidePanel}
                  type="button"
                  role="menuitemradio"
                  aria-checked={viewPreference?.sidePanel === sidePanel}
                  className={`session-menu-item ${viewPreference?.sidePanel === sidePanel ? 'active' : ''}`}
                  onClick={() => void updateViewPreferences({ sidePanel })}
                  disabled={viewPreferencePending || Boolean(viewPreference?.pictureInPicture)}
                >
                  <span>{sidePanel[0] + sidePanel.slice(1).toLowerCase()}</span>
                </button>
              ))}
              <button
                type="button"
                role="menuitemradio"
                aria-checked={viewPreference?.sidePanel === null}
                className={`session-menu-item ${viewPreference?.sidePanel === null ? 'active' : ''}`}
                onClick={() => void updateViewPreferences({ sidePanel: null })}
                disabled={viewPreferencePending || Boolean(viewPreference?.pictureInPicture)}
              >
                <span>Close side panel</span>
              </button>
            </div>
            <button type="button" role="menuitem" className="session-menu-item" onClick={() => void copyStreamLink()}>
              <Icon name="link" />
              <span>Copy Stream Link</span>
            </button>
            <button type="button" role="menuitem" className="session-menu-item" onClick={() => void togglePip()} disabled={viewPreferencePending}>
              <Icon name="pip" />
              <span>{viewPreference?.pictureInPicture ? 'Disable Picture-in-Picture' : 'Enable Picture-in-Picture'}</span>
            </button>
            <button type="button" role="menuitem" className="session-menu-item" onClick={() => void toggleFullscreen()}>
              <Icon name="fullscreen" />
              <span>Go Fullscreen</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="session-menu-item"
              onClick={() => {
                setMenuNotice(
                  `${joinedSession.session.kind === 'LIVE_STREAM' ? 'Live Stream' : 'Video Conference'} · ${joinedSession.stream?.status ?? joinedSession.session.status}`,
                );
                setSessionMenuOpen(false);
              }}
            >
              <Icon name="info" />
              <span>Session Details</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="session-menu-item"
              onClick={() => {
                setMenuNotice('Audio and video settings are configured.');
                setSessionMenuOpen(false);
              }}
            >
              <Icon name="settings" />
              <span>Settings</span>
            </button>
          </aside>
        )}
        {reactionOpen && (
          <aside className="reaction-picker" aria-label="Emoji reactions">
            <div className="reaction-picker-grid">
              {REACTIONS.map((option) => (
                <button key={option.code} type="button" className="reaction-option" aria-label={option.label} onClick={() => void sendReaction(option.code)} disabled={reactionSending}>
                  <span aria-hidden="true">{option.emoji}</span>
                  <small>{option.label}</small>
                </button>
              ))}
            </div>
            {reactionSending && <div className="reaction-state" role="status">Sending…</div>}
            {reactionError && <div className="reaction-error" role="alert">{reactionError}</div>}
            <button type="button" className="reaction-close" onClick={() => setReactionOpen(false)} disabled={reactionSending}>Close</button>
          </aside>
        )}
        {participantsOpen && (
          <aside className="participants-panel" aria-label="Session participants">
            <header className="participants-header">
              <div>
                <h2>Participants</h2>
                <span>{participants.length || joinedSession.participantCount} people</span>
              </div>
              <button className="participants-close" type="button" aria-label="Close participants" onClick={closeParticipants}>
                <Icon name="close" />
              </button>
            </header>
            <div className="participants-content" aria-live="polite">
              {participantsLoading && participants.length === 0 && <div className="participants-state">Loading participants…</div>}
              {!participantsLoading && participants.length === 0 && !participantsError && <div className="participants-state">No participants yet.</div>}
              {participantsError && <div className="participants-state participants-unavailable" role="alert">{participantsError}</div>}
              {participants.map((participant) => (
                <div className="participant-row" key={participant.id}>
                  <div className="participant-avatar">{participant.displayName.trim().split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div>
                  <div className="participant-details">
                    <strong>{participant.displayName}{participant.id === joinedSession.participant.id ? ' (You)' : ''}</strong>
                    <span>{participant.role}</span>
                  </div>
                  <button className="participant-overflow" type="button" aria-label={`Options for ${participant.displayName}`}><Icon name="dots" /></button>
                </div>
              ))}
            </div>
            <footer className="participants-footer">
              {participantsCursor ? (
                <button type="button" className="participants-more" onClick={() => void loadParticipants(participantsCursor)} disabled={participantsLoading}>
                  {participantsLoading ? 'Loading…' : 'View All'} <span aria-hidden="true">›</span>
                </button>
              ) : (
                <span>{participants.length > 0 ? 'All participants loaded' : ''}</span>
              )}
            </footer>
          </aside>
        )}
        {chatOpen && (
          <aside className="chat-panel" aria-label="Session chat">
            <header className="chat-header">
              <div className="chat-tabs"><button className="chat-tab active" type="button">Chat</button><button className="chat-tab" type="button">Participants</button></div>
              <button className="chat-close" type="button" aria-label="Close chat" onClick={() => setChatOpen(false)}><Icon name="close" /></button>
            </header>
            <div className="chat-content" aria-live="polite">
              {chatLoading && chatMessages.length === 0 && <div className="chat-state">Loading chat…</div>}
              {!chatLoading && chatMessages.length === 0 && !chatError && <div className="chat-empty"><h2>Start a conversation</h2><p>There are no messages here yet. Start a conversation by sending a message.</p></div>}
              {chatError && <div className="chat-error" role="alert">{chatError}</div>}
              {chatMessages.map((message) => <div className="chat-message" key={message.id}><span>{message.senderParticipantId === p.id ? 'You' : message.senderParticipantId}</span><p>{message.body}</p></div>)}
              {chatCursor && <button className="chat-more" type="button" onClick={() => void loadChat(chatCursor)} disabled={chatLoading}>{chatLoading ? 'Loading…' : 'Load more'}</button>}
              <div ref={chatEndRef} />
            </div>
            <div className="chat-compose">
              <div className="chat-recipient"><span>To</span><button type="button" className="chat-role"><Icon name="people" />Everyone</button></div>
              <div className="chat-input-row"><label htmlFor="chat-message" className="sr-only">Chat message</label><input id="chat-message" value={chatDraft} onChange={(event) => { setChatDraft(event.target.value); if (chatError) setChatError(''); }} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendChatMessage(); } }} placeholder="Send a message..." maxLength={1000} disabled={chatSending} /><button type="button" className="chat-icon-button" aria-label="Add emoji"><Icon name="smile" /></button><button type="button" className="chat-icon-button" aria-label="Send message" onClick={() => void sendChatMessage()} disabled={chatSending || !chatDraft.trim()}><Icon name="send" /></button></div>
            </div>
          </aside>
        )}
        {settingsOpen && (
          <aside className="participants-panel settings-panel" aria-label="Session settings">
            <header className="participants-header">
              <div>
                <h2>Settings</h2>
                <span>Layout &amp; view preferences</span>
              </div>
              <button className="participants-close" type="button" aria-label="Close settings" onClick={() => void updateViewPreferences({ sidePanel: null })}>
                <Icon name="close" />
              </button>
            </header>
            <div className="participants-content">
              <div className="participant-row">
                <div className="participant-details">
                  <strong>Current Layout</strong>
                  <span>{viewPreference?.layout ?? 'EQUAL_PROMINENCE'}</span>
                </div>
              </div>
              <div className="participant-row">
                <div className="participant-details">
                  <strong>Picture-in-Picture</strong>
                  <span>{viewPreference?.pictureInPicture ? 'Enabled' : 'Disabled'}</span>
                </div>
              </div>
              <div className="participant-row">
                <div className="participant-details">
                  <strong>Audio &amp; Video</strong>
                  <span>{p.microphoneEnabled ? 'Mic on' : 'Mic muted'} · {p.cameraEnabled ? 'Camera on' : 'Camera off'}</span>
                </div>
              </div>
            </div>
          </aside>
        )}
      </main>
    );
  }

  return (
    <main className="preview-page">
      <section className="preview-shell" aria-label="Pre-join preview" data-media-error={mediaErrorName || undefined}>
        <div className="brand-mark" aria-label="Video conferencing">
          <span /><span /><span /><span /><span /><span />
        </div>
        <header className="intro">
          <h1>Get Started</h1>
          <p>Setup your audio and video before joining</p>
        </header>
        <div className="status-row">
          <div className="status-chip">You are the first to join</div>
          <div className="kind-switch" role="group" aria-label="Session mode">
            <button
              type="button"
              className={`kind-option ${sessionKind === 'VIDEO_CONFERENCE' ? 'active' : ''}`}
              aria-pressed={sessionKind === 'VIDEO_CONFERENCE'}
              onClick={() => {
                bootstrapRef.current = null;
                setSessionKind('VIDEO_CONFERENCE');
              }}
            >
              Video Call
            </button>
            <button
              type="button"
              className={`kind-option ${sessionKind === 'LIVE_STREAM' ? 'active' : ''}`}
              aria-pressed={sessionKind === 'LIVE_STREAM'}
              onClick={() => {
                bootstrapRef.current = null;
                setSessionKind('LIVE_STREAM');
              }}
            >
              Live Stream
            </button>
          </div>
        </div>
        <div className="preview-content">
          <div className="video-tile">
            {preview.cameraEnabled ? (
              <video ref={videoRef} autoPlay playsInline muted className="preview-video" />
            ) : (
              <div className="avatar">{initials}</div>
            )}
            <div
              className={`tile-mic ${preview.microphoneEnabled ? '' : 'muted'}`}
              aria-label={preview.microphoneEnabled ? 'Microphone unmuted' : 'Microphone muted'}
              data-muted={String(!preview.microphoneEnabled)}
            >
              <Icon name={preview.microphoneEnabled ? 'mic' : 'mic-off'} />
            </div>
          </div>
          <div className="control-row">
            <div className="control-group">
              <button
                className={`split-control ${preview.cameraEnabled ? 'active' : ''}`}
                onClick={() => void toggle('camera')}
                disabled={pending || role === 'VIEWER'}
                aria-label="Toggle camera"
              >
                <Icon name="camera" /><span className="split-line" /><Icon name="dots" />
              </button>
              <button
                className={`split-control ${preview.microphoneEnabled ? 'active' : ''}`}
                onClick={() => void toggle('microphone')}
                disabled={pending || role === 'VIEWER'}
                aria-label="Toggle microphone"
              >
                <Icon name={preview.microphoneEnabled ? 'mic' : 'mic-off'} /><span className="split-line" /><Icon name="dots" />
              </button>
              <button className="icon-button" type="button" aria-label="Open settings"><Icon name="dots" /></button>
            </div>
            <button className="icon-button" type="button" aria-label="More options"><Icon name="dots" /></button>
          </div>
          <div className="name-row">
            <div className="field-wrap">
              <label htmlFor="display-name" className="sr-only">Display name</label>
              <input
                id="display-name"
                value={displayName}
                onChange={(event) => updateName(event.target.value)}
                placeholder="Enter name"
                maxLength={50}
              />
              {error && <span className="field-error" role="alert">{error}</span>}
            </div>
            <button
              className="join-button"
              onClick={() => void submitJoin()}
              disabled={pending || !preview.isReadyToJoin}
            >
              {pending ? 'Joining…' : <><Icon name="arrow" />Join</>}
            </button>
          </div>
        </div>
      </section>
      {dialog && (
        <div className="dialog-backdrop" role="presentation">
          <section className="permission-dialog" role="dialog" aria-modal="true" aria-labelledby="permission-title">
            <button className="dialog-close" onClick={() => setDialog(false)} aria-label="Close">
              <Icon name="close" />
            </button>
            <div className="dialog-icon"><Icon name="mic" /></div>
            <h2 id="permission-title">Allow camera and microphone</h2>
            <p>Permission was denied. Allow access in your browser settings, then retry.</p>
            <button
              className="retry-button"
              onClick={() => { setDialog(false); void requestPermissions(); }}
              disabled={pending}
            >
              <Icon name="retry" />Retry
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
