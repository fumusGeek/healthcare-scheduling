import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterInput } from './dto/register.input';
import { AuthPayloadModel } from './models/auth-payload.model';
import * as bcrypt from 'bcrypt';
import { LoginInput } from './dto/login.input';
import { ValidateTokenPayloadModel } from './models/validate-token-payload.model';
import { UserModel } from './models/user.model';

type JwtPayload = {
  sub: string;
  email: string;
};

type UserEntity = {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class AuthService {
  private readonly saltRounds = 12;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(input: RegisterInput): Promise<AuthPayloadModel> {
    const email = this.normalizeEmail(input.email);

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(input.password, this.saltRounds);

    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    return {
      accessToken: await this.signAccessToken(user.id, user.email),
      user: this.toUserModel(user),
    };
  }

  async login(input: LoginInput): Promise<AuthPayloadModel> {
    const email = this.normalizeEmail(input.email);

    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordvalid = await bcrypt.compare(input.password, user.password);

    if (!isPasswordvalid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      accessToken: await this.signAccessToken(user.id, user.email),
      user: this.toUserModel(user),
    };
  }

  async validateToken(token: string): Promise<ValidateTokenPayloadModel> {
    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        return { valid: false };
      }

      return {
        valid: true,
        user: this.toUserModel(user),
      };
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (_) {
      return { valid: false };
    }
  }

  private async signAccessToken(
    userId: string,
    email: string,
  ): Promise<string> {
    return this.jwtService.signAsync({
      sub: userId,
      email,
    });
  }

  private toUserModel(user: UserEntity): UserModel {
    return {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }
}
