import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { ShortenerRepository } from '../src/shortener/shortener.repository';

import { nanoid } from 'nanoid';
import { DbService } from '../src/db/db.service';

jest.mock('nanoid');
const mockedNanoid = nanoid as jest.MockedFunction<typeof nanoid>;

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  const repoMock: Partial<ShortenerRepository> = {
    saveMapping: async () => {},
    getMapping: async () => new Promise(() => 'http://test.com'),
    saveVisit: async () => {},
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ShortenerRepository)
      .useValue(repoMock)
      .overrideProvider(DbService)
      .useValue({})
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/shorten (POST)', () => {
    const mockShortId = '1234';
    mockedNanoid.mockReturnValue(mockShortId);
    return request(app.getHttpServer())
      .post('/shorten')
      .send({ url: 'https://test.com' })
      .expect(201)
      .expect((res) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        const parts = (res.body.shortUrl as string).split('/');
        expect(parts[parts.length - 1]).toBe(mockShortId);
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
