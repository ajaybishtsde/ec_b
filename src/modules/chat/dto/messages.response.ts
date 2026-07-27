export class MessageResponse {
  success!: boolean;
  message!: string;

  data!: {
    id: number;
    conversationId: number;
    senderId: number;
    content: string;
    isRead: boolean;
    createdAt: Date;
  };
}
