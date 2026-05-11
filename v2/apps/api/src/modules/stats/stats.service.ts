import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Donation, DonationDocument } from '@/modules/donations/donation.schema';
import { Fundraiser, FundraiserDocument } from '@/modules/fundraisers/fundraiser.schema';
import { MessagesService } from '@/modules/messages/messages.service';

@Injectable()
export class StatsService {
  constructor(
    @InjectModel(Donation.name) private readonly donationModel: Model<DonationDocument>,
    @InjectModel(Fundraiser.name) private readonly fundraiserModel: Model<FundraiserDocument>,
    private readonly messages: MessagesService,
  ) {}

  private async totalDonations(userId: string): Promise<number> {
    const res = await this.fundraiserModel.aggregate<{ total: number }>([
      { $match: { user: new Types.ObjectId(userId) } },
      {
        $lookup: {
          from: 'donations',
          let: { id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [{ $eq: ['$fundraiser', '$$id'] }, { $eq: ['$status', 'succeeded'] }],
                },
              },
            },
          ],
          as: 'donations',
        },
      },
      { $project: { count: { $size: '$donations' } } },
      { $group: { _id: null, total: { $sum: '$count' } } },
    ]);
    return res[0]?.total ?? 0;
  }

  private async totalFundraisers(userId: string): Promise<number> {
    return this.fundraiserModel.countDocuments({ user: new Types.ObjectId(userId) });
  }

  private async totalMoneySent(userId: string): Promise<number> {
    const res = await this.donationModel.aggregate<{ total: number }>([
      { $match: { user: new Types.ObjectId(userId), status: 'succeeded' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    return res[0]?.total ?? 0;
  }

  private async moneyReceivedBetween(
    userId: string,
    start: Date,
    end: Date,
  ): Promise<number> {
    const res = await this.donationModel.aggregate<{ total: number }>([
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
        $match: {
          'fundraiser.user': new Types.ObjectId(userId),
          status: 'succeeded',
          createdAt: { $gte: start, $lt: end },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    return res[0]?.total ?? 0;
  }

  private async totalMoneyReceived(userId: string): Promise<number> {
    return this.moneyReceivedBetween(userId, new Date(0), new Date(Date.now() + 1000));
  }

  private async lastFiveDonationsReceived(userId: string) {
    const fundraiserIds = (
      await this.fundraiserModel.find({ user: new Types.ObjectId(userId) }, '_id').lean()
    ).map((f) => f._id);
    if (fundraiserIds.length === 0) return [];
    return this.donationModel.aggregate([
      { $match: { fundraiser: { $in: fundraiserIds }, status: 'succeeded' } },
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
      { $sort: { createdAt: -1, _id: -1 } },
      { $limit: 5 },
    ]);
  }

  async forUser(userId: string) {
    const now = new Date();
    const windows = Array.from({ length: 5 }, (_, i) => {
      const end = new Date(now.getTime() - i * 7 * 24 * 60 * 60 * 1000);
      const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);
      return { start, end };
    }).reverse();

    const [
      weeklyReceived,
      totalDonations,
      totalFundraisers,
      totalMoneySent,
      totalMoneyReceived,
      messages,
      lastFiveDonationsReceived,
    ] = await Promise.all([
      Promise.all(windows.map((w) => this.moneyReceivedBetween(userId, w.start, w.end))),
      this.totalDonations(userId),
      this.totalFundraisers(userId),
      this.totalMoneySent(userId),
      this.totalMoneyReceived(userId),
      this.messages.lastFive(userId),
      this.lastFiveDonationsReceived(userId),
    ]);

    return {
      weeklyReceived,
      totalDonations,
      totalFundraisers,
      totalMoneySent,
      totalMoneyReceived,
      messages,
      lastFiveDonationsReceived,
    };
  }
}
