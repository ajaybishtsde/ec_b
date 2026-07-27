export class GetProfileResponse {
  success!: boolean;
  message!: string;
  data!: {
    email: string;
    userName: string;
    profile: {
      about: string | null;
      avatar: string | null;
      country: string | null;
    } | null;
  };
}
