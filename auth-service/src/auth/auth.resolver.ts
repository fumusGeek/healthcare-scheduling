import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { AuthPayloadModel } from './models/auth-payload.model';
import { RegisterInput } from './dto/register.input';
import { LoginInput } from './dto/login.input';
import { ValidateTokenPayloadModel } from './models/validate-token-payload.model';
import { ValidateTokenInput } from './dto/validate-token.input';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => AuthPayloadModel)
  register(@Args('input') input: RegisterInput): Promise<AuthPayloadModel> {
    return this.authService.register(input);
  }

  @Mutation(() => AuthPayloadModel)
  login(@Args('input') input: LoginInput): Promise<AuthPayloadModel> {
    return this.authService.login(input);
  }

  @Query(() => ValidateTokenPayloadModel)
  validateToken(
    @Args('input') input: ValidateTokenInput,
  ): Promise<ValidateTokenPayloadModel> {
    return this.authService.validateToken(input.token);
  }
}
