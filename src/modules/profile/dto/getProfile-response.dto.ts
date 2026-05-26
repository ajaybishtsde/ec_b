import { User } from '@prisma/client';

export class GetProfileResponse {
  success!: boolean;
  message!: string;
  data!: {
    about: string | null;
    avatar: string | null;
    country: string | null;
    user: {
      email: string;
      userName: string;
    };
  };
}
