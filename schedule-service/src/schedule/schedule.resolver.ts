import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ScheduleModel } from './models/schedule.model';
import { ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from 'src/auth/gql-auth-guard';
import { ScheduleService } from './schedule.service';
import { CreateScheduleInput } from './dto/create-schedule.input';
import { SchedulesArgs } from './dto/schedules.args';

@Resolver(() => ScheduleModel)
@UseGuards(GqlAuthGuard)
export class ScheduleResolver {
  constructor(private readonly scheduleService: ScheduleService) {}

  @Mutation(() => ScheduleModel)
  createSchedule(
    @Args('input')
    input: CreateScheduleInput,
  ): Promise<ScheduleModel> {
    return this.scheduleService.createSchedule(input);
  }

  @Query(() => [ScheduleModel])
  schedules(@Args() args: SchedulesArgs): Promise<ScheduleModel[]> {
    return this.scheduleService.schedules(args);
  }

  @Query(() => ScheduleModel)
  schedule(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<ScheduleModel> {
    return this.scheduleService.schedule(id);
  }

  @Mutation(() => ScheduleModel)
  deleteSchedule(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<ScheduleModel> {
    return this.scheduleService.deleteSchedule(id);
  }
}
