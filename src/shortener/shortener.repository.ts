import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { UrlMapping, UrlVisitEvent } from './entities';
import { RowDataPacket } from 'mysql2';

@Injectable()
export class ShortenerRepository {
  constructor(private readonly dbService: DbService) {}

  async saveMapping(mapping: UrlMapping) {
    const sql =
      'INSERT INTO url_mapping (short_id, long_url, created_at) VALUES (?, ?, ?)';

    await this.dbService
      .getPool()
      .execute(sql, [mapping.shortId, mapping.originalUrl, mapping.createdAt]);
  }

  async getMapping(shortId: string) {
    const sql = 'SELECT long_url FROM url_mapping u WHERE u.short_id = ?';

    const [rows] = await this.dbService.getPool().query<
      ({
        long_url: string;
      } & RowDataPacket)[]
    >(sql, [shortId]);

    return rows.length > 0 ? rows[0].long_url : null;
  }

  async saveVisit(visitEvent: UrlVisitEvent) {
    const sql =
      'INSERT INTO url_analytics (short_id, ip_address, user_agent, accessed_at) VALUES (?, ?, ?, ?)';

    await this.dbService
      .getPool()
      .execute(sql, [
        visitEvent.shortUrl,
        visitEvent.ip,
        visitEvent.userAgent,
        visitEvent.accessedAt,
      ]);
  }
}
