export class ConversationResponse {
  success!: boolean;
  message!: string;

  data!: {
    id: number;
    createdAt: Date;
    updatedAt: Date;
  };
}
