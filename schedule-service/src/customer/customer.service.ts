import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCustomerInput } from './dto/create-customer-input';
import { CustomerModel } from './models/customer.model';
import { UpdateCustomerInput } from './dto/update-customer-input';
import { CustomersArgs } from './dto/customer.args';

type CustomerEntity = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class CustomerService {
  constructor(private readonly prisma: PrismaService) {}

  async createCustomer(input: CreateCustomerInput): Promise<CustomerModel> {
    const email = this.normalizeEmail(input.email);

    const existingCustomer = await this.prisma.customer.findUnique({
      where: { email },
    });

    if (existingCustomer) {
      throw new ConflictException('Customer email already exists');
    }

    const customer = await this.prisma.customer.create({
      data: {
        name: input.name.trim(),
        email,
      },
    });

    return this.toCustomerModel(customer);
  }

  async updateCustomer(input: UpdateCustomerInput): Promise<CustomerModel> {
    await this.ensureCustomerExists(input.id);

    const data: {
      name?: string;
      email?: string;
    } = {};

    if (input.name !== undefined) {
      data.name = input.name.trim();
    }

    if (input.email !== undefined) {
      const email = this.normalizeEmail(input.email);

      const existingCustomer = await this.prisma.customer.findUnique({
        where: { email },
      });

      if (existingCustomer && existingCustomer.id !== input.id) {
        throw new ConflictException('Customer email already exists');
      }

      data.email = email;
    }

    const customer = await this.prisma.customer.update({
      where: { id: input.id },
      data,
    });

    return this.toCustomerModel(customer);
  }

  async customer(id: string): Promise<CustomerModel> {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return this.toCustomerModel(customer);
  }

  async customers(args: CustomersArgs): Promise<CustomerModel[]> {
    const skip = (args.page - 1) * args.limit;

    const customers = await this.prisma.customer.findMany({
      skip,
      take: args.limit,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return customers.map((customer) => this.toCustomerModel(customer));
  }

  async deleteCustomer(id: string): Promise<CustomerModel> {
    await this.ensureCustomerExists(id);

    const customer = await this.prisma.customer.delete({
      where: { id },
    });

    return this.toCustomerModel(customer);
  }

  private async ensureCustomerExists(id: string): Promise<void> {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private toCustomerModel(customer: CustomerEntity): CustomerModel {
    return {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
    };
  }
}
