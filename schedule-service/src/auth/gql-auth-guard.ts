import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthenticatedUser } from './authenticated-user.type';
import { AuthClientService } from './auth-client.service';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Request } from 'express';

type RequestWithUser = Request & {
  user?: AuthenticatedUser;
};

@Injectable()
export class GqlAuthGuard implements CanActivate {
  constructor(private readonly authClientService: AuthClientService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const gqlContext = GqlExecutionContext.create(context);
    const request = gqlContext.getContext<{ req: RequestWithUser }>().req;

    const token = this.extractBearerToken(request.headers.authorization);

    if (!token) {
      throw new UnauthorizedException('Missing bearer token');
    }

    const user = await this.authClientService.validateToken(token);

    request.user = user;

    return true;
  }

  private extractBearerToken(authorization?: string | string[]): string | null {
    if (!authorization || Array.isArray(authorization)) {
      return null;
    }

    const [type, token] = authorization.split(' ');

    if (type !== 'Bearer' || !token) {
      return null;
    }

    return token;
  }
}
