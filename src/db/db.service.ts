import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import * as mysql from 'mysql2/promise';

@Injectable()
export class DbService implements OnModuleInit, OnModuleDestroy {
  private pool: mysql.Pool;
  private logger = new Logger(this.constructor.name);

  constructor() {
    this.pool = mysql.createPool({
      host: process.env.DATABASE_HOST || 'localhost',
      port: Number.parseInt(process.env.DATABASE_PORT ?? '3306'),
      user: process.env.DATABASE_USER || 'root',
      password: process.env.DATABASE_PASSWORD || 'local',
      database: process.env.DATABASE_NAME || 'bask',
      waitForConnections: true,
    });
  }

  async onModuleInit() {
    return this.initializeDatabase();
  }

  private async initializeDatabase() {
    try {
      await this.pool.execute(`
        CREATE TABLE IF NOT EXISTS url_mapping (
          short_id VARCHAR(21) PRIMARY KEY,
          long_url TEXT NOT NULL,
          created_at TIMESTAMP NOT NULL,
          INDEX idx_created_at (created_at)
        );
        `);

      await this.pool.execute(`
        CREATE TABLE IF NOT EXISTS url_analytics (
          id INT AUTO_INCREMENT PRIMARY KEY,
          short_id VARCHAR(21) NOT NULL,
          accessed_at TIMESTAMP NOT NULL,
          ip_address VARCHAR(45),
          user_agent TEXT,
          FOREIGN KEY (short_id) REFERENCES url_mapping(short_id) ON DELETE CASCADE,
          INDEX idx_short_id (short_id),
          INDEX idx_accessed_at (accessed_at)
        );
        `);

      this.logger.verbose(`db initialized`);
    } catch (error) {
      this.logger.error(`db initialization failed: ${error}`);
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
    this.logger.verbose('db connection pool closed');
  }

  getPool() {
    return this.pool;
  }
}
