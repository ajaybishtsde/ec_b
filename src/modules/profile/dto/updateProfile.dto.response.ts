export class UpdateProfileDtoResponse {
  success!: boolean;
  message!: string;
  data!: {
    id: number;
    userId: number;
    country: string | null;
    about: string | null;
  };
}
