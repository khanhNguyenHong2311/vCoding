import { IsBoolean, IsOptional, IsString, IsUUID, ValidateIf } from 'class-validator';

export class JoinSessionDto {
  @IsString()
  readonly displayName!: string;

  @IsBoolean()
  readonly microphoneEnabled!: boolean;

  @IsBoolean()
  readonly cameraEnabled!: boolean;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  readonly microphoneDeviceId?: string | null;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  readonly cameraDeviceId?: string | null;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  readonly speakerDeviceId?: string | null;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsUUID()
  readonly virtualBackgroundId?: string | null;
}
