import {
  Body,
  Controller,
  Delete,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { ZodValidationPipe } from '@/common/pipes/zod-validation.pipe';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { UploadsService } from './uploads.service';

const uploadImageSchema = z.object({
  data: z.string().startsWith('data:'),
});

@ApiTags('uploads')
@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Post('image')
  async image(
    @Body(new ZodValidationPipe(uploadImageSchema)) body: { data: string },
  ) {
    return this.uploads.uploadImageFromDataUrl(body.data);
  }

  @Post('video')
  @UseInterceptors(FileInterceptor('video', { limits: { fileSize: 100 * 1024 * 1024 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { video: { type: 'string', format: 'binary' } },
    },
  })
  async video(@UploadedFile() file: Express.Multer.File) {
    return this.uploads.uploadVideoBuffer(file.buffer, file.originalname);
  }

  @Delete(':publicId')
  async remove(@Param('publicId') publicId: string) {
    await this.uploads.destroy(decodeURIComponent(publicId));
    return { success: true };
  }
}
