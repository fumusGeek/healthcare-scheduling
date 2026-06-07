import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateDoctorInput } from './dto/create-doctor-input';
import { DoctorModel } from './models/doctor.model';
import { UpdateDoctorInput } from './dto/update-doctor-input';
import { DoctorsArgs } from './dto/doctor.args';

type DoctorEntity = {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class DoctorService {
  constructor(private readonly prisma: PrismaService) {}

  async createDoctor(input: CreateDoctorInput): Promise<DoctorModel> {
    const doctor = await this.prisma.doctor.create({
      data: {
        name: input.name.trim(),
      },
    });

    return this.toDoctorModel(doctor);
  }

  async updateDoctor(input: UpdateDoctorInput): Promise<DoctorModel> {
    await this.ensureDoctorExists(input.id);

    const data: {
      name?: string;
    } = {};

    if (input.name !== undefined) {
      data.name = input.name.trim();
    }

    const doctor = await this.prisma.doctor.update({
      where: { id: input.id },
      data,
    });

    return this.toDoctorModel(doctor);
  }

  async doctors(args: DoctorsArgs): Promise<DoctorModel[]> {
    const skip = (args.page - 1) * args.limit;

    const doctors = await this.prisma.doctor.findMany({
      skip,
      take: args.limit,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return doctors.map((doctor) => this.toDoctorModel(doctor));
  }

  async doctor(id: string): Promise<DoctorModel> {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    return this.toDoctorModel(doctor);
  }

  async deleteDoctor(id: string): Promise<DoctorModel> {
    await this.ensureDoctorExists(id);

    const scheduleCount = await this.prisma.schedule.count({
      where: { doctorId: id },
    });

    if (scheduleCount > 0) {
      throw new ConflictException('Doctor still has schedules');
    }

    const doctor = await this.prisma.doctor.delete({
      where: { id },
    });

    return this.toDoctorModel(doctor);
  }

  private async ensureDoctorExists(id: string): Promise<void> {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }
  }

  private toDoctorModel(doctor: DoctorEntity): DoctorModel {
    return {
      id: doctor.id,
      name: doctor.name,
      createdAt: doctor.createdAt,
      updatedAt: doctor.updatedAt,
    };
  }
}
