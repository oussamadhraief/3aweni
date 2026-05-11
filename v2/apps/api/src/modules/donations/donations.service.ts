import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import type { CreateDonationInput } from '@3aweni/shared';
import { Donation, DonationDocument } from './donation.schema';
import { Fundraiser, FundraiserDocument } from '@/modules/fundraisers/fundraiser.schema';

@Injectable()
export class DonationsService {
  constructor(
    @InjectModel(Donation.name) private readonly donationModel: Model<DonationDocument>,
    @InjectModel(Fundraiser.name) private readonly fundraiserModel: Model<FundraiserDocument>,
  ) {}

  async createPending(
    userId: string | null,
    fundraiserId: string,
    input: CreateDonationInput,
    paymentProvider: string,
    paymentRef: string,
  ): Promise<DonationDocument> {
    if (!Types.ObjectId.isValid(fundraiserId)) throw new NotFoundException('Fundraiser not found');
    const fundraiser = await this.fundraiserModel.findById(fundraiserId);
    if (!fundraiser) throw new NotFoundException('Fundraiser not found');

    return this.donationModel.create({
      user: userId ? new Types.ObjectId(userId) : null,
      fundraiser: fundraiser._id,
      amount: input.amount,
      tip: input.tip ?? 0,
      incognito: input.incognito ?? false,
      message: input.message ?? '',
      status: 'pending',
      paymentProvider,
      paymentRef,
    });
  }

  async markSucceeded(paymentRef: string): Promise<DonationDocument | null> {
    return this.donationModel.findOneAndUpdate(
      { paymentRef },
      { $set: { status: 'succeeded' } },
      { new: true },
    );
  }

  async markFailed(paymentRef: string): Promise<DonationDocument | null> {
    return this.donationModel.findOneAndUpdate(
      { paymentRef },
      { $set: { status: 'failed' } },
      { new: true },
    );
  }

  async listForFundraiser(fundraiserId: string, page: number, pageSize = 10) {
    if (!Types.ObjectId.isValid(fundraiserId)) throw new NotFoundException('Fundraiser not found');
    const filter = { fundraiser: new Types.ObjectId(fundraiserId), status: 'succeeded' };
    const [items, total] = await Promise.all([
      this.donationModel
        .find(filter)
        .populate('user', '-password -refreshTokenHash')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize),
      this.donationModel.countDocuments(filter),
    ]);
    return { items, total, page, pageSize };
  }

  async listSupportForFundraiser(fundraiserId: string, page: number, pageSize = 10) {
    if (!Types.ObjectId.isValid(fundraiserId)) throw new NotFoundException('Fundraiser not found');
    const filter = {
      fundraiser: new Types.ObjectId(fundraiserId),
      status: 'succeeded',
      incognito: false,
      message: { $ne: '' },
    };
    const [items, total] = await Promise.all([
      this.donationModel
        .find(filter)
        .populate('user', '-password -refreshTokenHash')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize),
      this.donationModel.countDocuments(filter),
    ]);
    return { items, total, page, pageSize };
  }

  async listSentByUser(userId: string, page: number, pageSize = 10) {
    const filter = { user: new Types.ObjectId(userId), status: 'succeeded' };
    const [items, total] = await Promise.all([
      this.donationModel
        .find(filter)
        .populate({
          path: 'fundraiser',
          populate: { path: 'user', select: '-password -refreshTokenHash' },
        })
        .populate('user', '-password -refreshTokenHash')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize),
      this.donationModel.countDocuments(filter),
    ]);
    return { items, total, page, pageSize };
  }

  async listReceivedByOwner(ownerId: string, page: number, pageSize = 10) {
    const ownerFundraisers = await this.fundraiserModel
      .find({ user: new Types.ObjectId(ownerId) }, '_id')
      .lean();
    const fundraiserIds = ownerFundraisers.map((f) => f._id);
    if (fundraiserIds.length === 0) return { items: [], total: 0, page, pageSize };

    const match = { fundraiser: { $in: fundraiserIds }, status: 'succeeded' } as const;
    const [items, total] = await Promise.all([
      this.donationModel.aggregate([
        { $match: match },
        {
          $lookup: {
            from: 'fundraisers',
            localField: 'fundraiser',
            foreignField: '_id',
            as: 'fundraiser',
          },
        },
        { $unwind: '$fundraiser' },
        {
          $lookup: {
            from: 'users',
            localField: 'user',
            foreignField: '_id',
            as: 'user',
          },
        },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        {
          $addFields: {
            user: {
              $cond: { if: '$incognito', then: null, else: '$user' },
            },
          },
        },
        { $sort: { createdAt: -1, _id: -1 } },
        { $skip: (page - 1) * pageSize },
        { $limit: pageSize },
        {
          $project: {
            _id: 1,
            user: 1,
            fundraiser: 1,
            amount: 1,
            tip: 1,
            incognito: 1,
            message: 1,
            status: 1,
            createdAt: 1,
          },
        },
      ]),
      this.donationModel.countDocuments(match),
    ]);
    return { items, total, page, pageSize };
  }
}
