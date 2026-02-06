import { Injectable } from '@nestjs/common';
import { ShortenerRepository } from './shortener.repository';
import { nanoid } from 'nanoid';
import type { UrlMapping, UrlVisitEvent, VisitorData } from './entities';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class ShortenerService {
  constructor(
    private readonly repo: ShortenerRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(url: string): Promise<string> {
    const shortId = nanoid();

    const mapping: UrlMapping = {
      shortId,
      originalUrl: url,
      createdAt: new Date(),
    };

    await this.repo.saveMapping(mapping);

    return shortId;
  }

  async getOriginal(
    shortUrl: string,
    visitor: VisitorData,
  ): Promise<string | null> {
    const url = await this.repo.getMapping(shortUrl);

    if (!url) return null;

    this.eventEmitter.emit('url.visited', {
      ip: visitor.ip,
      shortUrl,
      userAgent: visitor.userAgent,
      accessedAt: new Date(),
    } satisfies UrlVisitEvent);

    return url;
  }

  @OnEvent('url.visited', { async: true })
  async handleVisit(visitEvent: UrlVisitEvent): Promise<void> {
    await this.repo.saveVisit(visitEvent);
  }
}
