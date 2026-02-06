import {
  Body,
  Controller,
  Get,
  HttpRedirectResponse,
  Param,
  Post,
  Redirect,
  Req,
} from '@nestjs/common';
import { ShortenerService } from './shortener.service';
import { type Request } from 'express';

@Controller()
export class ShortenerController {
  constructor(private readonly service: ShortenerService) {}

  @Post('shorten')
  async shorten(@Req() req: Request, @Body('url') url: string) {
    const shortId = await this.service.create(url);

    const protocol = req.protocol;
    const host = req.get('host') ?? 'localhost';
    const shortUrl = `${protocol}://${host}/${shortId}`;

    return { shortUrl };
  }

  @Get(':shortUrl')
  @Redirect()
  async redirect(@Req() req: Request, @Param('shortUrl') shortUrl: string) {
    const forwardedFor = req.get('x-forwarded-for');

    const ip =
      req.ip ||
      (typeof forwardedFor === 'string'
        ? forwardedFor.split(',')[0]
        : forwardedFor?.[0]) ||
      req.socket.remoteAddress;

    const userAgent = req.get('user-agent');

    const url = await this.service.getOriginal(shortUrl, {
      ip: ip ?? 'unknown',
      userAgent: userAgent ?? 'unknown',
    });

    return {
      url: url ?? 'https://google.com',
      statusCode: 302,
    } satisfies HttpRedirectResponse;
  }
}
