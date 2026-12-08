import { expect } from 'chai';
import request from 'supertest';
import { buildApp } from '../src/app.ts';

describe('GET /health', () => {
  let app: ReturnType<typeof buildApp>;

  beforeEach(async () => {
    app = buildApp();
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns 200 with status ok', async () => {
    const response = await request(app.server).get('/health');

    expect(response.status).to.equal(200);
    expect(response.body).to.deep.equal({ status: 'ok' });
  });
});

describe('unknown routes', () => {
  let app: ReturnType<typeof buildApp>;

  beforeEach(async () => {
    app = buildApp();
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  it('returns 404 for unknown paths', async () => {
    const response = await request(app.server).get('/food');

    expect(response.status).to.equal(404);
  });
});
