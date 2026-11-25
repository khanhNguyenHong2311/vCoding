import { IsBoolean, IsEnum, IsOptional, IsString, ValidateIf } from 'class-validator';

export enum SessionLayout {
  EQUAL_PROMINENCE = 'EQUAL_PROMINENCE',
  SIDEBAR = 'SIDEBAR',
  PRESENTER = 'PRESENTER',
}

export enum SessionSidePanel {
  CHAT = 'CHAT',
  PARTICIPANTS = 'PARTICIPANTS',
  SETTINGS = 'SETTINGS',
}

export class UpdatePreferencesDto {
  @IsOptional()
  @IsString()
  microphoneDeviceId?: string | null;

  @IsOptional()
  @IsString()
  cameraDeviceId?: string | null;

  @IsOptional()
  @IsString()
  speakerDeviceId?: string | null;

  @IsOptional()
  @IsString()
  virtualBackgroundId?: string | null;

  @ValidateIf((_obj, value) => value !== undefined)
  @IsEnum(SessionLayout)
  layout?: SessionLayout;

  @IsOptional()
  @IsString()
  focusedParticipantId?: string | null;

  @IsOptional()
  @IsEnum(SessionSidePanel)
  sidePanel?: SessionSidePanel | null;

  @ValidateIf((_obj, value) => value !== undefined)
  @IsBoolean()
  pictureInPicture?: boolean;
}
