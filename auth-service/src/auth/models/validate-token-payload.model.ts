import { Field, ObjectType } from '@nestjs/graphql';
import { UserModel } from './user.model';

@ObjectType()
export class ValidateTokenPayloadModel {
  @Field()
  valid!: boolean;

  @Field(() => UserModel, { nullable: true })
  user?: UserModel;
}
