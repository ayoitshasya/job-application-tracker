const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Application = require('../src/models/Application');

let mongo;

// Start a temporary in-memory MongoDB for the tests.
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

// Start every test with an empty collection.
beforeEach(async () => {
  await Application.deleteMany({});
});

const sample = { company: 'Acme', role: 'Developer', status: 'Applied' };

describe('POST /api/applications', () => {
  it('creates an application and sets lastUpdated', async () => {
    const res = await request(app).post('/api/applications').send(sample);
    expect(res.status).toBe(201);
    expect(res.body.company).toBe('Acme');
    expect(res.body.lastUpdated).toBeDefined();
  });

  it('ignores a lastUpdated sent by the client', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...sample, lastUpdated: '2000-01-01' });
    expect(new Date(res.body.lastUpdated).getFullYear()).toBeGreaterThan(2000);
  });

  it('rejects a missing company', async () => {
    const res = await request(app).post('/api/applications').send({ role: 'Dev' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('company');
  });

  it('rejects an invalid status', async () => {
    const res = await request(app).post('/api/applications').send({ ...sample, status: 'Maybe' });
    expect(res.status).toBe(400);
  });

  it('rejects an invalid job link', async () => {
    const res = await request(app).post('/api/applications').send({ ...sample, jobLink: 'not a url' });
    expect(res.status).toBe(400);
  });

  it('rejects an ftp:// job link but accepts https://', async () => {
    const ftp = await request(app)
      .post('/api/applications')
      .send({ ...sample, jobLink: 'ftp://example.com/job' });
    expect(ftp.status).toBe(400);
    expect(ftp.body.errors[0].field).toBe('jobLink');

    const https = await request(app)
      .post('/api/applications')
      .send({ ...sample, jobLink: 'https://example.com/job' });
    expect(https.status).toBe(201);
  });

  // Each field accepts exactly its maximum length and rejects one more.
  it.each([
    ['company', 100, 'company must be 100 characters or fewer'],
    ['role', 100, 'role must be 100 characters or fewer'],
    ['notes', 1000, 'notes must be 1000 characters or fewer'],
  ])('limits %s to %i characters', async (field, max, message) => {
    const ok = await request(app)
      .post('/api/applications')
      .send({ ...sample, [field]: 'a'.repeat(max) });
    expect(ok.status).toBe(201);

    const tooLong = await request(app)
      .post('/api/applications')
      .send({ ...sample, [field]: 'a'.repeat(max + 1) });
    expect(tooLong.status).toBe(400);
    expect(tooLong.body.errors.map((e) => e.message)).toContain(message);
  });

  it('limits jobLink to 2048 characters', async () => {
    const prefix = 'https://example.com/';
    const ok = await request(app)
      .post('/api/applications')
      .send({ ...sample, jobLink: prefix + 'a'.repeat(2048 - prefix.length) });
    expect(ok.status).toBe(201);

    const tooLong = await request(app)
      .post('/api/applications')
      .send({ ...sample, jobLink: prefix + 'a'.repeat(2049 - prefix.length) });
    expect(tooLong.status).toBe(400);
    expect(tooLong.body.errors.map((e) => e.message)).toContain(
      'jobLink must be 2048 characters or fewer'
    );
  });

  it('applies the length limits when updating too', async () => {
    const created = await Application.create(sample);
    const res = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ notes: 'a'.repeat(1001) });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/applications', () => {
  beforeEach(async () => {
    await Application.create([
      { company: 'Acme', role: 'Developer', status: 'Applied' },
      { company: 'Globex', role: 'Designer', status: 'Interview' },
      { company: 'Initech', role: 'Developer', status: 'Rejected' },
    ]);
  });

  it('returns all applications', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  it('filters by status', async () => {
    const res = await request(app).get('/api/applications?status=Interview');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].company).toBe('Globex');
  });

  it('searches by company or role, ignoring case', async () => {
    const byCompany = await request(app).get('/api/applications?search=acme');
    expect(byCompany.body).toHaveLength(1);
    const byRole = await request(app).get('/api/applications?search=DEVELOPER');
    expect(byRole.body).toHaveLength(2);
  });

  it('rejects an invalid status filter', async () => {
    const res = await request(app).get('/api/applications?status=Nope');
    expect(res.status).toBe(400);
  });
});

describe('GET/PUT/DELETE /api/applications/:id', () => {
  it('gets one application', async () => {
    const created = await Application.create(sample);
    const res = await request(app).get(`/api/applications/${created._id}`);
    expect(res.status).toBe(200);
    expect(res.body.role).toBe('Developer');
  });

  it('updates an application and refreshes lastUpdated', async () => {
    const old = new Date('2020-01-01');
    const created = await Application.create({ ...sample, lastUpdated: old });
    const res = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ status: 'Offer' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Offer');
    expect(new Date(res.body.lastUpdated).getTime()).toBeGreaterThan(old.getTime());
  });

  it('deletes an application', async () => {
    const created = await Application.create(sample);
    const res = await request(app).delete(`/api/applications/${created._id}`);
    expect(res.status).toBe(200);
    expect(await Application.countDocuments()).toBe(0);
  });

  it('returns 404 for an id that does not exist', async () => {
    const res = await request(app).get(`/api/applications/${new mongoose.Types.ObjectId()}`);
    expect(res.status).toBe(404);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await request(app).get('/api/applications/123');
    expect(res.status).toBe(400);
  });
});

describe('unknown routes', () => {
  it('returns 404 JSON', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
    expect(res.body.message).toBeDefined();
  });
});
