import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CustomerModel } from './models/customer.model';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from 'src/auth/gql-auth-guard';
import { CustomerService } from './customer.service';
import { CreateCustomerInput } from './dto/create-customer-input';
import { UpdateCustomerInput } from './dto/update-customer-input';
import { CustomersArgs } from './dto/customer.args';

@Resolver(() => CustomerModel)
@UseGuards(GqlAuthGuard)
export class CustomerResolver {
  constructor(private readonly customerService: CustomerService) {}

  @Mutation(() => CustomerModel)
  createCustomer(
    @Args('input') input: CreateCustomerInput,
  ): Promise<CustomerModel> {
    return this.customerService.createCustomer(input);
  }

  @Mutation(() => CustomerModel)
  updateCustomer(
    @Args('input') input: UpdateCustomerInput,
  ): Promise<CustomerModel> {
    return this.customerService.updateCustomer(input);
  }

  @Query(() => [CustomerModel])
  customers(@Args() args: CustomersArgs): Promise<CustomerModel[]> {
    return this.customerService.customers(args);
  }

  @Query(() => CustomerModel)
  customer(@Args('id', { type: () => ID }) id: string): Promise<CustomerModel> {
    return this.customerService.customer(id);
  }

  @Mutation(() => CustomerModel)
  deleteCustomer(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<CustomerModel> {
    return this.customerService.deleteCustomer(id);
  }
}
