import { Field, InputType } from '@nestjs/graphql';
import { IsDateString, IsString, IsUUID, MinLength } from 'class-validator';

@InputType()
export class CreateScheduleInput {
  @Field()
  @IsString()
  @MinLength(3)
  objective!: string;

  @Field()
  @IsUUID()
  customerId!: string;

  @Field()
  @IsUUID()
  doctorId!: string;

  @Field()
  @IsDateString()
  scheduledAt!: string;
}
