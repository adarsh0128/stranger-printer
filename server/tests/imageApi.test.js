import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import sharp from 'sharp';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { createImageService } from '../src/services/imageService.js';
import Image from '../src/models/Image.js';

let mongod;
let app;
let uploadedCount = 0;
const deletedPublicIds = [];

async function makeTestImageBuffer({ width = 120, height = 90, r = 220, g = 180, b = 140, format = 'png' } = {}) {
  const img = sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r, g, b },
    },
  });

  if (format === 'jpeg') return img.jpeg().toBuffer();
  if (format === 'webp') return img.webp().toBuffer();
  return img.png().toBuffer();
}

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());

  const mockImageService = createImageService({
    uploadFn: async () => {
      uploadedCount += 1;
      return {
        imageUrl: `https://res.cloudinary.com/demo/image/upload/v1/stranger-printer/test-${uploadedCount}.webp`,
        publicId: `stranger-printer/test-${uploadedCount}`,
        moderatedRejected: false,
      };
    },
    deleteFn: async (publicId) => {
      deletedPublicIds.push(publicId);
      return { result: 'ok' };
    },
  });

  app = createApp({
    imageService: mockImageService,
    disableRateLimits: true,
  });
});

test.after(async () => {
  await disconnectDB();
  if (mongod) {
    await mongod.stop();
  }
});

test.beforeEach(async () => {
  await Image.deleteMany({});
  deletedPublicIds.length = 0;
});

test('GET /api/health returns healthy status when database is connected', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.database, 'connected');
});

test('GET /api/images/next handles empty queue gracefully', async () => {
  const res = await request(app).get('/api/images/next');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.available, false);
  assert.equal(res.body.data, null);
});

test('POST /api/images/upload rejects missing file and spoofed image contents', async () => {
  const missingRes = await request(app).post('/api/images/upload');
  assert.equal(missingRes.status, 400);
  assert.equal(missingRes.body.error.code, 'MISSING_FILE');

  const spoofedRes = await request(app)
    .post('/api/images/upload')
    .attach('image', Buffer.from('not really a png file content'), {
      filename: 'fake.png',
      contentType: 'image/png',
    });

  assert.equal(spoofedRes.status, 415);
  assert.equal(spoofedRes.body.error.code, 'INVALID_IMAGE_SIGNATURE');
});

test('POST /api/images/upload accepts valid PNG/JPEG/WEBP and blocks duplicate pending uploads', async () => {
  const pngBuffer = await makeTestImageBuffer({ r: 20, g: 30, b: 40, format: 'png' });

  const uploadRes = await request(app)
    .post('/api/images/upload')
    .attach('image', pngBuffer, { filename: 'memory.png', contentType: 'image/png' });

  assert.equal(uploadRes.status, 201);
  assert.equal(uploadRes.body.ok, true);
  assert.match(uploadRes.body.data.receiptCode, /^PX-[0-9A-F]{8}$/);
  assert.equal(uploadRes.body.data._id, undefined);
  assert.equal(uploadRes.body.data.publicId, undefined);

  const dupRes = await request(app)
    .post('/api/images/upload')
    .attach('image', pngBuffer, { filename: 'memory.png', contentType: 'image/png' });

  assert.equal(dupRes.status, 409);
  assert.equal(dupRes.body.error.code, 'DUPLICATE_IMAGE');
});

test('GET /api/images/next delivers each image atomically once under concurrent requests', async () => {
  const buffers = await Promise.all([
    makeTestImageBuffer({ r: 200, g: 10, b: 10, format: 'jpeg' }),
    makeTestImageBuffer({ r: 10, g: 200, b: 10, format: 'png' }),
    makeTestImageBuffer({ r: 10, g: 10, b: 200, format: 'webp' }),
  ]);

  for (const [idx, buf] of buffers.entries()) {
    const ext = idx === 0 ? 'jpg' : idx === 1 ? 'png' : 'webp';
    const mime = idx === 0 ? 'image/jpeg' : idx === 1 ? 'image/png' : 'image/webp';
    const res = await request(app)
      .post('/api/images/upload')
      .attach('image', buf, { filename: `photo-${idx}.${ext}`, contentType: mime });
    assert.equal(res.status, 201);
  }

  // Fire 5 simultaneous GET /api/images/next calls for 3 available pictures
  const responses = await Promise.all(
    Array.from({ length: 5 }, () => request(app).get('/api/images/next'))
  );

  const delivered = responses.filter((r) => r.body.available === true);
  const empty = responses.filter((r) => r.body.available === false);

  assert.equal(delivered.length, 3);
  assert.equal(empty.length, 2);

  const receiptCodes = new Set(delivered.map((r) => r.body.data.receiptCode));
  assert.equal(receiptCodes.size, 3);

  for (const r of delivered) {
    assert.equal(r.body.data._id, undefined);
    assert.equal(r.body.data.publicId, undefined);
  }

  const statsRes = await request(app).get('/api/stats');
  assert.equal(statsRes.status, 200);
  assert.deepEqual(statsRes.body.data, {
    totalUploaded: 3,
    totalDelivered: 3,
    totalExchanged: 3,
    pendingCount: 0,
  });
});

test('POST /api/images/report rejects reported picture and cleans up storage', async () => {
  const buf = await makeTestImageBuffer({ r: 90, g: 90, b: 90, format: 'jpeg' });
  await request(app)
    .post('/api/images/upload')
    .attach('image', buf, { filename: 'report-me.jpg', contentType: 'image/jpeg' });

  const nextRes = await request(app).get('/api/images/next');
  const receiptCode = nextRes.body.data.receiptCode;

  const reportRes = await request(app)
    .post('/api/images/report')
    .send({ receiptCode, reason: 'inappropriate' });

  assert.equal(reportRes.status, 200);
  assert.equal(reportRes.body.ok, true);
  assert.equal(deletedPublicIds.length, 1);

  const statsRes = await request(app).get('/api/stats');
  assert.equal(statsRes.body.data.totalUploaded, 0);
  assert.equal(statsRes.body.data.totalDelivered, 0);
});

test('POST /api/images/upload rejects files exceeding 10 MB', async () => {
  const oversized = Buffer.alloc(10 * 1024 * 1024 + 1024, 0);
  // Prepend PNG magic bytes so only size limit triggers
  oversized[0] = 0x89;
  oversized[1] = 0x50;
  oversized[2] = 0x4e;
  oversized[3] = 0x47;

  const res = await request(app)
    .post('/api/images/upload')
    .attach('image', oversized, { filename: 'huge.png', contentType: 'image/png' });

  assert.equal(res.status, 413);
  assert.equal(res.body.error.code, 'FILE_TOO_LARGE');
});

test('Rate limiter enforces request cap when enabled', async () => {
  const prevMax = process.env.RATE_LIMIT_NEXT_MAX;
  process.env.RATE_LIMIT_NEXT_MAX = '2';

  const limitedApp = createApp({
    imageService: createImageService({
      uploadFn: async () => ({ imageUrl: 'https://example.com/a.webp', publicId: 'a', moderatedRejected: false }),
      deleteFn: async () => ({ result: 'ok' }),
    }),
    disableRateLimits: false,
  });

  const r1 = await request(limitedApp).get('/api/images/next');
  const r2 = await request(limitedApp).get('/api/images/next');
  const r3 = await request(limitedApp).get('/api/images/next');

  process.env.RATE_LIMIT_NEXT_MAX = prevMax || '';

  assert.equal(r1.status, 200);
  assert.equal(r2.status, 200);
  assert.equal(r3.status, 429);
  assert.equal(r3.body.error.code, 'RATE_LIMIT_EXCEEDED');
});

