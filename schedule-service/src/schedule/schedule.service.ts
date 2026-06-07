import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateScheduleInput } from './dto/create-schedule.input';
import { ScheduleModel } from './models/schedule.model';
import { SchedulesArgs } from './dto/schedules.args';
import { Prisma, Schedule } from 'src/generated/prisma/client';

@Injectable()
export class ScheduleService {
  constructor(private readonly prisma: PrismaService) {}

  async createSchedule(input: CreateScheduleInput): Promise<ScheduleModel> {
    const customer = await this.prisma.customer.findUnique({
      where: {
        id: input.customerId,
      },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const doctor = await this.prisma.doctor.findUnique({
      where: {
        id: input.doctorId,
      },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    const conflictingSchedule = await this.prisma.schedule.findUnique({
      where: {
        doctorId_scheduledAt: {
          doctorId: input.doctorId,
          scheduledAt: new Date(input.scheduledAt),
        },
      },
    });

    if (conflictingSchedule) {
      throw new ConflictException('Doctor already has schedule at this time');
    }

    const schedule = await this.prisma.schedule.create({
      data: {
        objective: input.objective.trim(),
        customerId: input.customerId,
        doctorId: input.doctorId,
        scheduledAt: new Date(input.scheduledAt),
      },
    });

    return schedule;
  }

  async schedules(args: SchedulesArgs): Promise<ScheduleModel[]> {
    const skip = (args.page - 1) * args.limit;

    const where: Prisma.ScheduleWhereInput = {
      customerId: args.customerId,
      doctorId: args.doctorId,
      scheduledAt: {
        gte: args.from ? new Date(args.from) : undefined,
        lte: args.to ? new Date(args.to) : undefined,
      },
    };

    const schedules = await this.prisma.schedule.findMany({
      where,
      skip,
      take: args.limit,
      orderBy: {
        scheduledAt: 'asc',
      },
    });

    return schedules.map((schedule) => this.toScheduleModel(schedule));
  }

  async schedule(id: string): Promise<ScheduleModel> {
    const schedule = await this.prisma.schedule.findUnique({
      where: { id },
    });

    if (!schedule) {
      throw new NotFoundException('Schedule not found');
    }

    return this.toScheduleModel(schedule);
  }

  async deleteSchedule(id: string): Promise<ScheduleModel> {
    await this.ensureScheduleExists(id);

    const schedule = await this.prisma.schedule.delete({
      where: { id },
    });

    return this.toScheduleModel(schedule);
  }

  private async ensureScheduleExists(id: string): Promise<void> {
    const schedule = await this.prisma.schedule.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!schedule) {
      throw new NotFoundException('Schedule not found');
    }
  }

  private toScheduleModel(schedule: Schedule): ScheduleModel {
    return {
      id: schedule.id,
      objective: schedule.objective,
      customerId: schedule.customerId,
      doctorId: schedule.doctorId,
      scheduledAt: schedule.scheduledAt,
      createdAt: schedule.createdAt,
      updatedAt: schedule.updatedAt,
    };
  }
}
