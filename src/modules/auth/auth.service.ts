import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterUserResponse } from './dto/register-response.dto';
import { randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class AuthService {
  private readonly SALT_ROUNDS = 12;

  constructor(
    private prismaService: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<RegisterUserResponse> {
    const { email, userName, password } = registerDto;

    try {
      const emailExist = await this.prismaService.user.findUnique({
        where: { email },
      });

      if (emailExist)
        throw new ConflictException('User with this email already exists');

      const userNameExist = await this.prismaService.user.findUnique({
        where: { userName },
      });

      if (userNameExist)
        throw new ConflictException('Thi user name is already taken');

      const hashedPassword = await bcrypt.hash(password, this.SALT_ROUNDS);

      const user = await this.prismaService.user.create({
        data: {
          ...registerDto,
          password: hashedPassword,
        },
        select: {
          id: true,
          email: true,
          userName: true,
          role: true,
        },
      });

      const tokens = await this.generateToken(user.id, user.email);

      await this.updateRefreshToken(user.id, tokens.refreshToken);

      return {
        status: true,
        user: {
          ...user,
          refreshToken: tokens.refreshToken,
          accessToken: tokens.accessToken,
        },
      };
    } catch (error) {
      console.log('error', error);
      throw error;
    }
  }

  //   generate tokens
  async generateToken(userId: number, email: string) {
    const payload = { sub: userId, email };
    const refreshId = randomBytes(16).toString('hex');
    console.log(
      "this.configService.get('JWT_REFRESH_SECRET_KEY'),",
      this.configService.get('JWT_REFRESH_SECRET_KEY'),
    );
    try {
      const [accessToken, refreshToken] = await Promise.all([
        this.jwtService.signAsync(payload, { expiresIn: '15m' }),
        this.jwtService.signAsync(
          { ...payload, refreshId },
          {
            secret: this.configService.get('JWT_REFRESH_SECRET_KEY'),

            expiresIn: '7d',
          },
        ),
      ]);
      return { accessToken, refreshToken };
    } catch (error) {
      console.log('error when generating token', error);
      throw error;
    }
  }

  async updateRefreshToken(id: number, refreshToken: string): Promise<void> {
    const hashed = await bcrypt.hash(refreshToken, this.SALT_ROUNDS);

    await this.prismaService.user.update({
      where: {
        id,
      },
      data: {
        refreshToken: hashed,
      },
    });
  }

  async refreshTokens(id: number): Promise<RegisterUserResponse> {
    const user = await this.prismaService.user.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        email: true,
        userName: true,
        role: true,
      },
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const tokens = await this.generateToken(user.id, user.email);
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return {
      status: true,
      user: {
        ...user,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    };
  }

  async logout(userId: number) {
    try {
      await this.prismaService.user.update({
        where: { id: userId },
        data: { refreshToken: null },
      });
    } catch (error) {
      throw new ForbiddenException('Logout failed');
    }
  }
  async login(loginDto: LoginDto): Promise<RegisterUserResponse> {
    const { email, password } = loginDto;
    const user = await this.prismaService.user.findUnique({
      where: {
        email,
      },
    });
    if (!user || !(await bcrypt.compare(password, user?.password))) {
      throw new UnauthorizedException('Email or Password does not match');
    }
    const tokens = await this.generateToken(user.id, user.email);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      status: true,
      user: {
        id: user.id,
        email: user.email,
        userName: user.userName,
        role: user.role,
        refreshToken: tokens.refreshToken,
        accessToken: tokens.accessToken,
      },
    };
  }
}
