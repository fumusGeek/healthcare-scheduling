import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { DoctorModel } from './models/doctor.model';
import { GqlAuthGuard } from 'src/auth/gql-auth-guard';
import { DoctorService } from './doctor.service';
import { CreateDoctorInput } from './dto/create-doctor-input';
import { UpdateDoctorInput } from './dto/update-doctor-input';
import { DoctorsArgs } from './dto/doctor.args';
import { ParseUUIDPipe, UseGuards } from '@nestjs/common';

@Resolver(() => DoctorModel)
@UseGuards(GqlAuthGuard)
export class DoctorResolver {
  constructor(private readonly doctorService: DoctorService) {}

  @Mutation(() => DoctorModel)
  createDoctor(@Args('input') input: CreateDoctorInput): Promise<DoctorModel> {
    return this.doctorService.createDoctor(input);
  }

  @Mutation(() => DoctorModel)
  updateDoctor(@Args('input') input: UpdateDoctorInput): Promise<DoctorModel> {
    return this.doctorService.updateDoctor(input);
  }

  @Query(() => [DoctorModel])
  doctors(@Args() args: DoctorsArgs): Promise<DoctorModel[]> {
    return this.doctorService.doctors(args);
  }

  @Query(() => DoctorModel)
  doctor(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<DoctorModel> {
    return this.doctorService.doctor(id);
  }

  @Mutation(() => DoctorModel)
  deleteDoctor(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
  ): Promise<DoctorModel> {
    return this.doctorService.deleteDoctor(id);
  }
}
