import { Role } from '@prisma/client';

export class RegisterUserResponse {
  status!: boolean;
  user!: {
    id: number;
    email: string;
    userName: string | null;
    role: Role;
    accessToken: string;
    refreshToken: string;
  };
}
