import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { SendContactMessageInput } from '@3aweni/shared';
import { ContactMessage, ContactMessageDocument } from './message.schema';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(ContactMessage.name)
    private readonly model: Model<ContactMessageDocument>,
  ) {}

  async create(
    input: SendContactMessageInput,
    senderId: string | null,
  ): Promise<ContactMessageDocument> {
    if (!Types.ObjectId.isValid(input.recipientId as string)) {
      throw new NotFoundException('Recipient not found');
    }
    return this.model.create({
      recipientId: new Types.ObjectId(input.recipientId as string),
      senderId: senderId ? new Types.ObjectId(senderId) : null,
      name: input.name,
      email: input.email,
      message: input.message,
    });
  }

  async listReceived(userId: string, page: number, pageSize = 12) {
    const filter = { recipientId: new Types.ObjectId(userId) };
    const [items, total] = await Promise.all([
      this.model
        .find(filter)
        .populate('senderId', '-password -refreshTokenHash')
        .populate('recipientId', '-password -refreshTokenHash')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize),
      this.model.countDocuments(filter),
    ]);
    return { items, total, page, pageSize };
  }

  async markSeen(userId: string, messageId: string): Promise<void> {
    if (!Types.ObjectId.isValid(messageId)) throw new NotFoundException('Message not found');
    const doc = await this.model.findById(messageId);
    if (!doc) throw new NotFoundException('Message not found');
    if (String(doc.recipientId) !== userId) throw new ForbiddenException();
    doc.seen = true;
    await doc.save();
  }

  async unreadCount(userId: string): Promise<number> {
    return this.model.countDocuments({
      recipientId: new Types.ObjectId(userId),
      seen: false,
    });
  }

  async lastFive(userId: string) {
    return this.model
      .find({ recipientId: new Types.ObjectId(userId) })
      .populate('senderId', '-password -refreshTokenHash')
      .populate('recipientId', '-password -refreshTokenHash')
      .sort({ createdAt: -1, _id: -1 })
      .limit(5);
  }
}
