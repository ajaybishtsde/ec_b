import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { ConversationType } from '@prisma/client';
import { SendMessageDto } from './dto/send-message.dto';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  async createConversation(senderId: number, dto: CreateConversationDto) {
    const { receiverId } = dto;

    // Prevent self chat
    if (senderId === receiverId) {
      throw new BadRequestException(
        'You cannot create a conversation with yourself.',
      );
    }

    // make sure reveivr exist
    const receiver = await this.prisma.user.findUnique({
      where: {
        id: receiverId,
      },
    });

    if (!receiver) {
      throw new NotFoundException('Receiver not found.');
    }

    // Check whether a private conversation already exists
    const existingConversation = await this.prisma.conversation.findFirst({
      where: {
        type: ConversationType.PRIVATE,
        AND: [
          {
            conversationParticipants: {
              some: {
                userId: senderId,
              },
            },
          },
          {
            conversationParticipants: {
              some: {
                userId: receiverId,
              },
            },
          },
        ],
      },
      include: {
        conversationParticipants: true,
      },
    });

    if (
      existingConversation &&
      existingConversation.conversationParticipants.length === 2
    ) {
      return existingConversation;
    }

    // Create new conversation
    return this.prisma.conversation.create({
      data: {
        type: ConversationType.PRIVATE,
        conversationParticipants: {
          create: [
            {
              userId: senderId,
            },
            {
              userId: receiverId,
            },
          ],
        },
      },
      include: {
        conversationParticipants: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async getConversationList() {}

  async getConversation() {}

  async sendMessage(senderId: number, dto: SendMessageDto) {
    console.log(senderId, dto);
    const { content, conversationId } = dto;

    const conversation = await this.prisma.conversation.findUnique({
      where: {
        id: conversationId,
      },
    });

    if (!conversation) throw new NotFoundException('Conversation not found');

    const participant = await this.prisma.conversationParticipant.findUnique({
      where: {
        userId_conversationId: {
          userId: senderId,
          conversationId,
        },
      },
    });

    if (!participant)
      throw new ForbiddenException('You are not a part of this conversation');

    const message = await this.prisma.message.create({
      data: { senderId, ...dto },
      include: {
        sender: true,
      },
    });
    return message;
  }

  async getMessages() {}

  async markAsRead() {}
}
