import { Controller, Get, Patch, Post } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('conversations')
  async createConversation() {
    return await this.chatService.createConversation();
  }

  @Get('conversations')
  async getConversations() {
    return await this.chatService.getConversationList();
  }

  @Get('conversations/:id')
  async getConversation() {
    return await this.chatService.getConversation();
  }

  @Post('messages')
  async sendMessage() {
    return await this.chatService.sendMessage();
  }

  @Get('/conversations/:conversationId/messages')
  async getMessages() {
    return this.chatService.getMessages();
  }

  @Patch('messages/:messageId/read')
  async markAsRead() {
    return await this.chatService.markAsRead();
  }
}
