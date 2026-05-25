import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { RegisterUserResponse } from './dto/register-response.dto';
import { JwtAuthGuard } from 'src/common/gaurds/jwt.auth.gaurd';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenGaurd } from './gaurd/refresh-token.gaurd';
import type { Request, Response } from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<any> {
    return await this.authService.register(registerDto);
  }

  @Get('refresh')
  @UseGuards(RefreshTokenGaurd)
  async refresh(
    @GetUser('id') userId: number,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.refreshTokens(userId);
    res.cookie('refresh_token', tokens.user.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return {
      accessToken: tokens.user.accessToken,
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@GetUser('id') userId: number) {
    await this.authService.logout(userId);
    return { status: true, message: 'Successfully logged out' };
  }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.authService.login(loginDto);

    res.cookie('refresh_token', tokens.user.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return {
      accessToken: tokens.user.accessToken,
    };
  }

  @Get('test')
  @UseGuards(JwtAuthGuard)
  async test(@Req() req: Request) {
    console.log('>>>>>>>>>>>>>>>>>>>>>>>re', req.cookies);
    return 'ths i test';
  }
}
