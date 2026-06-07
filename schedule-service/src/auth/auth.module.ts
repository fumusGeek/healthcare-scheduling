import { Module } from '@nestjs/common';
import { AuthClientService } from './auth-client.service';
import { GqlAuthGuard } from './gql-auth-guard';

@Module({
  providers: [AuthClientService, GqlAuthGuard],
  exports: [AuthClientService, GqlAuthGuard],
})
export class AuthModule {}
