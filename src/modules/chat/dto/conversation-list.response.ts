export class ConversationListResponse {
  success!: boolean;
  message!: string;

  data!: {
    id: number;

    participant: {
      id: number;
      userName: string;
      avatar: string | null;
    };

    lastMessage: {
      id: number;
      content: string;
      createdAt: Date;
    } | null;

    unreadCount: number;
  }[];
}
