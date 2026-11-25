import { IsEnum, IsInt } from 'class-validator';

export enum LiveStreamAction {
  START = 'START',
  STOP = 'STOP',
}

export class LiveStreamCommandDto {
  @IsEnum(LiveStreamAction)
  action!: LiveStreamAction;

  @IsInt()
  expectedVersion!: number;
}
