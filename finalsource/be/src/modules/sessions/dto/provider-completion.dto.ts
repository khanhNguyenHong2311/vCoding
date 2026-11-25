import { IsBoolean, IsInt, IsUUID } from 'class-validator';

export class ProviderCompletionDto {
  @IsUUID()
  resourceId!: string;

  @IsInt()
  expectedVersion!: number;

  @IsBoolean()
  succeeded!: boolean;
}
