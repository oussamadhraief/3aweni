import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);
  private readonly preset?: string;

  constructor(private readonly config: ConfigService) {
    const cloud = this.config.get<string>('CLOUDINARY_CLOUD_NAME');
    const key = this.config.get<string>('CLOUDINARY_API_KEY');
    const secret = this.config.get<string>('CLOUDINARY_API_SECRET');
    this.preset = this.config.get<string>('CLOUDINARY_UPLOAD_PRESET');
    if (cloud && key && secret) {
      cloudinary.config({ cloud_name: cloud, api_key: key, api_secret: secret, secure: true });
    } else {
      this.logger.warn('Cloudinary credentials are missing; uploads will fail until configured');
    }
  }

  async uploadImageFromDataUrl(dataUrl: string): Promise<{ publicId: string; url: string }> {
    if (!dataUrl?.startsWith('data:')) {
      throw new BadRequestException('Expected a data URL');
    }
    const response: UploadApiResponse = await cloudinary.uploader.upload(dataUrl, {
      upload_preset: this.preset,
      folder: '3aweni/images',
    });
    return { publicId: response.public_id, url: response.secure_url };
  }

  async uploadVideoBuffer(
    buffer: Buffer,
    filename: string,
  ): Promise<{ publicId: string; url: string }> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'video',
          upload_preset: this.preset,
          folder: '3aweni/videos',
          filename_override: filename,
        },
        (err, res) => {
          if (err || !res) return reject(err ?? new Error('Upload failed'));
          resolve({ publicId: res.public_id, url: res.secure_url });
        },
      );
      stream.end(buffer);
    });
  }

  async destroy(publicId: string, resourceType: 'image' | 'video' = 'image'): Promise<void> {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  }
}
