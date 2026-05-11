import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model, Types } from 'mongoose';
import type {
  CreateFundraiserInput,
  SearchFundraisersInput,
  UpdateFundraiserInput,
  UpdateFundraiserMediaInput,
} from '@3aweni/shared';
import { Fundraiser, FundraiserDocument } from './fundraiser.schema';
import { Donation, DonationDocument } from '@/modules/donations/donation.schema';

@Injectable()
export class FundraisersService {
  constructor(
    @InjectModel(Fundraiser.name) private readonly model: Model<FundraiserDocument>,
    @InjectModel(Donation.name) private readonly donationModel: Model<DonationDocument>,
  ) {}

  private assertId(id: string): void {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Fundraiser not found');
  }

  async create(userId: string, input: CreateFundraiserInput): Promise<FundraiserDocument> {
    return this.model.create({
      user: new Types.ObjectId(userId),
      category: input.category,
      state: input.state,
      zipCode: input.zipCode,
      type: input.type,
      title: input.title,
      goal: input.goal,
      archived: false,
      secondaryImages: [],
      secondaryVideos: [],
    });
  }

  async findById(id: string): Promise<FundraiserDocument> {
    this.assertId(id);
    const doc = await this.model.findById(id).populate('user', '-password -refreshTokenHash');
    if (!doc) throw new NotFoundException('Fundraiser not found');
    return doc;
  }

  async listByOwner(userId: string): Promise<FundraiserDocument[]> {
    return this.model
      .find({ user: new Types.ObjectId(userId), archived: false })
      .sort({ createdAt: -1 });
  }

  async listByCategory(category: string): Promise<FundraiserDocument[]> {
    return this.model.find({ category, archived: false }).sort({ createdAt: -1 });
  }

  async update(
    userId: string,
    id: string,
    input: UpdateFundraiserInput,
  ): Promise<FundraiserDocument> {
    const doc = await this.findById(id);
    if (String(doc.user) !== userId) throw new ForbiddenException();
    Object.assign(doc, input);
    await doc.save();
    return doc;
  }

  async updateImage(
    userId: string,
    id: string,
    image: string,
  ): Promise<FundraiserDocument> {
    const doc = await this.findById(id);
    if (String(doc.user) !== userId) throw new ForbiddenException();
    doc.image = image;
    await doc.save();
    return doc;
  }

  async updateMedia(
    userId: string,
    id: string,
    input: UpdateFundraiserMediaInput,
  ): Promise<FundraiserDocument> {
    const doc = await this.findById(id);
    if (String(doc.user) !== userId) throw new ForbiddenException();
    if (input.secondaryImages !== undefined) doc.secondaryImages = input.secondaryImages;
    if (input.secondaryVideos !== undefined) doc.secondaryVideos = input.secondaryVideos;
    await doc.save();
    return doc;
  }

  async archive(userId: string, id: string): Promise<void> {
    const doc = await this.findById(id);
    if (String(doc.user) !== userId) throw new ForbiddenException();
    doc.archived = true;
    await doc.save();
  }

  async collectedAmount(fundraiserId: string): Promise<number> {
    if (!Types.ObjectId.isValid(fundraiserId)) return 0;
    const res = await this.donationModel.aggregate<{ amount: number }>([
      { $match: { fundraiser: new Types.ObjectId(fundraiserId), status: 'succeeded' } },
      { $group: { _id: null, amount: { $sum: '$amount' } } },
    ]);
    return res[0]?.amount ?? 0;
  }

  async totalDonations(fundraiserId: string): Promise<number> {
    return this.donationModel.countDocuments({
      fundraiser: new Types.ObjectId(fundraiserId),
      status: 'succeeded',
    });
  }

  async topDonation(fundraiserId: string) {
    return this.donationModel
      .findOne({ fundraiser: new Types.ObjectId(fundraiserId), status: 'succeeded' })
      .sort({ amount: -1 })
      .populate('user', '-password -refreshTokenHash');
  }

  async firstDonation(fundraiserId: string) {
    return this.donationModel
      .findOne({ fundraiser: new Types.ObjectId(fundraiserId), status: 'succeeded' })
      .sort({ createdAt: 1 })
      .populate('user', '-password -refreshTokenHash');
  }

  async mostRecentDonation(fundraiserId: string) {
    return this.donationModel
      .findOne({ fundraiser: new Types.ObjectId(fundraiserId), status: 'succeeded' })
      .sort({ createdAt: -1 })
      .populate('user', '-password -refreshTokenHash');
  }

  async singleView(id: string) {
    const [fundraiser, collectedAmount, totalDonations, topDonation, mostRecentDonation, firstDonation] =
      await Promise.all([
        this.findById(id),
        this.collectedAmount(id),
        this.totalDonations(id),
        this.topDonation(id),
        this.mostRecentDonation(id),
        this.firstDonation(id),
      ]);
    return {
      fundraiser,
      collectedAmount,
      totalDonations,
      topDonation,
      mostRecentDonation,
      firstDonation,
    };
  }

  async withStats(docs: FundraiserDocument[]) {
    return Promise.all(
      docs.map(async (doc) => {
        const [collectedAmount, recent] = await Promise.all([
          this.collectedAmount(doc.id),
          this.donationModel
            .findOne({ fundraiser: doc._id, status: 'succeeded' })
            .sort({ createdAt: -1 })
            .select('createdAt'),
        ]);
        return {
          ...doc.toObject({ versionKey: false }),
          collectedAmount,
          lastDonationCreatedAt: recent?.get('createdAt') ?? null,
        };
      }),
    );
  }

  async trending(limit = 5) {
    const sinceLastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return this.donationModel.aggregate([
      { $match: { createdAt: { $gte: sinceLastWeek }, status: 'succeeded' } },
      { $group: { _id: '$fundraiser', totalDonations: { $sum: 1 } } },
      {
        $lookup: {
          from: 'fundraisers',
          localField: '_id',
          foreignField: '_id',
          as: 'fundraiserData',
        },
      },
      { $unwind: '$fundraiserData' },
      { $match: { 'fundraiserData.archived': false } },
      { $sort: { totalDonations: -1, _id: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: '$fundraiserData._id',
          title: '$fundraiserData.title',
          image: '$fundraiserData.image',
          state: '$fundraiserData.state',
          goal: '$fundraiserData.goal',
        },
      },
    ]);
  }

  async close(state: string, limit = 5) {
    return this.model.aggregate([
      { $match: { state, archived: false } },
      { $sort: { createdAt: -1, _id: -1 } },
      { $limit: limit },
      { $project: { _id: 1, image: 1, title: 1 } },
    ]);
  }

  async search(input: SearchFundraisersInput, userState?: string) {
    const match: mongoose.FilterQuery<Fundraiser> = { archived: false };

    if (input.q) {
      const regex = new RegExp(input.q, 'i');
      match.$or = [{ title: regex }, { description: regex }, { state: regex }];
    }
    if (input.category) {
      match.category = Array.isArray(input.category)
        ? { $in: input.category }
        : input.category;
    }
    if (input.nearMe && userState) match.state = userState;
    if (input.state) match.state = input.state;

    const pipeline: mongoose.PipelineStage[] = [
      { $match: match },
      {
        $lookup: {
          from: 'donations',
          let: { fundraiserId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$fundraiser', '$$fundraiserId'] },
                    { $eq: ['$status', 'succeeded'] },
                  ],
                },
              },
            },
          ],
          as: 'donations',
        },
      },
      {
        $addFields: {
          collectedAmount: { $sum: '$donations.amount' },
          lastDonationCreatedAt: { $max: '$donations.createdAt' },
        },
      },
      {
        $project: {
          donations: 0,
        },
      },
    ];

    if (input.closeToGoal) {
      pipeline.push({
        $match: { $expr: { $gte: ['$collectedAmount', { $subtract: ['$goal', 50] }] } },
      });
    }

    pipeline.push({ $sort: { createdAt: -1, _id: -1 } });

    const page = input.page;
    const pageSize = input.pageSize;
    const skip = (page - 1) * pageSize;

    const [items, totalAgg] = await Promise.all([
      this.model.aggregate([...pipeline, { $skip: skip }, { $limit: pageSize }]),
      this.model.aggregate([...pipeline, { $count: 'total' }]),
    ]);

    return {
      items,
      total: totalAgg[0]?.total ?? 0,
      page,
      pageSize,
    };
  }
}
