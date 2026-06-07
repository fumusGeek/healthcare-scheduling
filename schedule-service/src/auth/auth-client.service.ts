import {
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthenticatedUser } from './authenticated-user.type';
import { ConfigService } from '@nestjs/config';

type ValidateTokenResponse = {
  data?: {
    validateToken?: {
      valid: boolean;
      user?: AuthenticatedUser | null;
    };
  };
  errors?: unknown[];
};

@Injectable()
export class AuthClientService {
  constructor(private readonly configService: ConfigService) {}

  async validateToken(token: string): Promise<AuthenticatedUser> {
    const authServiceUrl =
      this.configService.getOrThrow<string>('AUTH_SERVICE_URL');

    let response: Response;

    try {
      response = await fetch(authServiceUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `
                query ValidateToken($input: ValidateTokenInput!) {
                validateToken(input: $input) {
                valid
                user {
                    id
                    email
                    createdAt
                    updatedAt
                    }
                }
            }
            `,
          variables: {
            input: {
              token,
            },
          },
        }),
      });
    } catch {
      throw new ServiceUnavailableException('Auth service is unavailable');
    }

    if (!response.ok) {
      throw new ServiceUnavailableException('Auth service returned an error');
    }

    const result = (await response.json()) as ValidateTokenResponse;
    const payload = result.data?.validateToken;

    if (!payload?.valid || !payload.user) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    return payload.user;
  }
}
