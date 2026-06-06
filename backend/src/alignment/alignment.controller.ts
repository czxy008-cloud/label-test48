import {
  Controller,
  Post,
  Param,
  Body,
  Get,
  Query,
  UseGuards,
  Request,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { AlignmentService } from './alignment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('alignment')
export class AlignmentController {
  constructor(private readonly alignmentService: AlignmentService) {}

  @Post('import/:storyId/:audioId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  importTranscript(
    @Param('storyId') storyId: string,
    @Param('audioId') audioId: string,
    @Body() body: { content: string; format: 'srt' | 'vtt' | 'text' },
    @Request() req,
  ) {
    return this.alignmentService.importTranscript(
      storyId,
      audioId,
      body.content,
      body.format,
      req.user.id,
    );
  }

  @Get('export/:storyId')
  async exportTranscript(
    @Param('storyId') storyId: string,
    @Query('format') format: 'srt' | 'vtt' | 'text' = 'srt',
    @Res() res: Response,
  ) {
    const content = await this.alignmentService.exportTranscript(storyId, format);

    const mimeTypes = {
      srt: 'application/x-subrip',
      vtt: 'text/vtt',
      text: 'text/plain',
    };

    const extensions = {
      srt: 'srt',
      vtt: 'vtt',
      text: 'txt',
    };

    res.setHeader('Content-Type', mimeTypes[format]);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="transcript.${extensions[format]}"`,
    );
    res.status(HttpStatus.OK).send(content);
  }

  @Post('preview')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  previewAlignment(
    @Body() body: { content: string; format: 'srt' | 'vtt' | 'text'; duration?: number },
  ) {
    let segments;
    const duration = body.duration || 60;

    switch (body.format) {
      case 'srt':
        segments = this.alignmentService.parseSRT(body.content);
        break;
      case 'vtt':
        segments = this.alignmentService.parseVTT(body.content);
        break;
      case 'text':
        segments = this.alignmentService.simpleAutoAlign(body.content, duration);
        break;
      default:
        segments = [];
    }

    return {
      segments,
      count: segments.length,
    };
  }
}
