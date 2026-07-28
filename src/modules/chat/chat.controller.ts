import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { JwtAuthGuard } from 'src/common/gaurds/jwt.auth.gaurd';
import { SendMessageDto } from './dto/send-message.dto';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('conversations')
  async createConversation(
    @Body() dto: CreateConversationDto,
    @GetUser('id') userId: number,
  ) {
    return await this.chatService.createConversation(userId, dto);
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
  async sendMessage(
    @GetUser('id') userId: number,
    @Body() dto: SendMessageDto,
  ) {
    return await this.chatService.sendMessage(userId, dto);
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
