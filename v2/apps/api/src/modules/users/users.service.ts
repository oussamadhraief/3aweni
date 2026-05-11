import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import bcrypt from 'bcryptjs';
import type {
  UpdateEmailInput,
  UpdatePasswordInput,
  UpdateUserInfoInput,
} from '@3aweni/shared';
import { User, UserDocument } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  async findById(id: string): Promise<UserDocument> {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('User not found');
    const user = await this.userModel.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() });
  }

  async create(input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<UserDocument> {
    const existing = await this.findByEmail(input.email);
    if (existing) throw new BadRequestException('User already exists');
    const hashed = await bcrypt.hash(input.password, 10);
    const user = await this.userModel.create({
      name: input.name.trim(),
      email: input.email.toLowerCase().trim(),
      password: hashed,
      phone: input.phone,
    });
    return user;
  }

  async updateInfo(userId: string, input: UpdateUserInfoInput): Promise<UserDocument> {
    const user = await this.findById(userId);
    if (input.name !== undefined) user.name = input.name;
    if (input.phone !== undefined) user.phone = input.phone || undefined;
    await user.save();
    return user;
  }

  async updateEmail(userId: string, input: UpdateEmailInput): Promise<UserDocument> {
    const existing = await this.findByEmail(input.email);
    if (existing && existing.id !== userId) throw new BadRequestException('Email already in use');
    const user = await this.findById(userId);
    user.email = input.email.toLowerCase();
    user.emailVerified = false;
    await user.save();
    return user;
  }

  async updatePassword(userId: string, input: UpdatePasswordInput): Promise<void> {
    const user = await this.findById(userId);
    const match = await bcrypt.compare(input.currentPassword, user.password);
    if (!match) throw new UnauthorizedException('Current password is incorrect');
    user.password = await bcrypt.hash(input.newPassword, 10);
    user.refreshTokenHash = undefined;
    await user.save();
  }

  async setImage(userId: string, image: string | null): Promise<UserDocument> {
    const user = await this.findById(userId);
    user.image = image ?? '';
    await user.save();
    return user;
  }

  async setRefreshTokenHash(userId: string, hash: string | null): Promise<void> {
    await this.userModel.updateOne(
      { _id: userId },
      { $set: { refreshTokenHash: hash ?? undefined } },
    );
  }

  async updatePasswordByReset(userId: string, newPassword: string): Promise<void> {
    const user = await this.findById(userId);
    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokenHash = undefined;
    await user.save();
  }

  toPublic(user: UserDocument) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone ?? null,
      image: user.image ?? null,
      role: user.role,
      emailVerified: user.emailVerified,
      createdAt: (user.get('createdAt') as Date).toISOString(),
      updatedAt: (user.get('updatedAt') as Date).toISOString(),
    };
  }
}
