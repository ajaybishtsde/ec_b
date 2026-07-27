import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateProfileDto } from './dto/updateProfile.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateProfileDtoResponse } from './dto/updateProfile.dto.response';
import { GetProfileResponse } from './dto/getProfile-response.dto';

@Injectable()
export class ProfileService {
  constructor(private prismaService: PrismaService) {}

  async getProfile(userId: number): Promise<GetProfileResponse> {
    console.log(userId);
    try {
      const user = await this.prismaService.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          email: true,
          userName: true,
          profile: {
            select: {
              about: true,
              avatar: true,
              country: true,
            },
          },
        },
      });
      console.log('>>>m>>>.', user);
      if (!user) throw new NotFoundException('User not found');
      return {
        success: true,
        message: 'User data fetched successfully',
        data: user,
      };
    } catch (error) {
      console.log('error when getting profile', error);
      throw error;
    }
  }

  async updateProfile(
    addProfileDto: UpdateProfileDto,
    userId: number,
    file?: Express.Multer.File,
  ): Promise<UpdateProfileDtoResponse> {
    const avatar = file?.filename;
    try {
      const user = await this.prismaService.profile.upsert({
        where: {
          userId,
        },
        update: {
          ...addProfileDto,
          ...(avatar && { avatar }),
        },
        create: {
          ...addProfileDto,
          ...(avatar && { avatar }),
          userId,
        },
      });
      return {
        success: true,
        message: 'Profile updated',
        data: user,
      };
    } catch (error) {
      console.log('Error when adding profile data', error);
      throw error;
    }
  }
}
