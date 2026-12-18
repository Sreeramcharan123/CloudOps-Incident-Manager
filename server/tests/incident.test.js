const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../app');
const { Incident } = require('../models/Incident');
const { connectDB } = require('../config/db');
const { errorHandler } = require('../middleware/errorHandler');

describe('CloudOps Incident Management API', () => {
  const store = new Map();
  const originals = {};
  let clockOffset = 0;

  function makeNextTimestamp() {
    clockOffset += 1000;
    return new Date(Date.now() + clockOffset);
  }

  function matchesFilter(doc, filter) {
    if (filter.status && doc.status !== filter.status) return false;
    if (filter.priority && doc.priority !== filter.priority) return false;
    if (filter.title && filter.title.$regex) {
      const regex = new RegExp(filter.title.$regex, filter.title.$options || '');
      if (!regex.test(doc.title)) return false;
    }
    return true;
  }

  before(() => {
    originals.create = Incident.create;
    originals.find = Incident.find;
    originals.findById = Incident.findById;
    originals.findByIdAndUpdate = Incident.findByIdAndUpdate;
    originals.findByIdAndDelete = Incident.findByIdAndDelete;
    originals.aggregate = Incident.aggregate;

    Incident.create = async (payload) => {
      const doc = new Incident(payload);
      const validationError = doc.validateSync();
      if (validationError) throw validationError;

      const now = makeNextTimestamp();
      const record = doc.toObject();
      record.createdAt = now;
      record.updatedAt = now;
      store.set(record._id.toString(), record);
      return record;
    };

    Incident.find = (filter = {}) => {
      const results = Array.from(store.values())
        .filter((doc) => matchesFilter(doc, filter))
        .map((doc) => ({ ...doc }));

      return {
        sort: async (sortSpec = {}) => {
          if (sortSpec.createdAt === -1) {
            results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          }
          return results;
        },
      };
    };

    Incident.findById = async (id) => {
      const record = store.get(String(id));
      return record ? { ...record } : null;
    };

    Incident.findByIdAndUpdate = async (id, updates, options = {}) => {
      const existing = store.get(String(id));
      if (!existing) return null;

      const merged = { ...existing, ...updates };
      const doc = new Incident(merged);
      if (options.runValidators) {
        const validationError = doc.validateSync();
        if (validationError) throw validationError;
      }

      const updated = {
        ...doc.toObject(),
        _id: existing._id,
        createdAt: existing.createdAt,
        updatedAt: makeNextTimestamp(),
      };
      store.set(String(id), updated);
      return options.new ? { ...updated } : { ...existing };
    };

    Incident.findByIdAndDelete = async (id) => {
      const key = String(id);
      const existing = store.get(key);
      if (!existing) return null;
      store.delete(key);
      return { ...existing };
    };

    Incident.aggregate = async () => {
      const counts = new Map();
      for (const doc of store.values()) {
        counts.set(doc.status, (counts.get(doc.status) || 0) + 1);
      }
      return Array.from(counts.entries()).map(([_id, count]) => ({ _id, count }));
    };
  });

  after(() => {
    Incident.create = originals.create;
    Incident.find = originals.find;
    Incident.findById = originals.findById;
    Incident.findByIdAndUpdate = originals.findByIdAndUpdate;
    Incident.findByIdAndDelete = originals.findByIdAndDelete;
    Incident.aggregate = originals.aggregate;
  });

  beforeEach(() => {
    store.clear();
  });

  describe('GET /api/health', () => {
    it('returns 200 with service health metadata', async () => {
      const res = await request(app).get('/api/health');

      assert.equal(res.status, 200);
      assert.equal(res.headers['x-powered-by'], undefined);
      assert.equal(res.body.success, true);
      assert.equal(res.body.status, 'ok');
      assert.equal(res.body.service, 'CloudOps Incident Management API');
      assert.ok(res.body.timestamp);
      assert.equal(typeof res.body.uptimeSeconds, 'number');
    });
  });

  describe('POST /api/incidents', () => {
    it('creates an incident with defaults and timestamps (201)', async () => {
      const payload = {
        title: '  Auth API 502 spike  ',
        description: 'Gateway returning 502 errors on /oauth/token under peak load.',
        serviceName: 'auth-service',
        category: 'Application',
        assignedTo: '   ',
      };

      const res = await request(app).post('/api/incidents').send(payload);

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.title, 'Auth API 502 spike');
      assert.equal(res.body.data.priority, 'Medium');
      assert.equal(res.body.data.status, 'Open');
      assert.equal(res.body.data.assignedTo, 'Unassigned');
      assert.ok(res.body.data._id);
      assert.ok(res.body.data.createdAt);
      assert.ok(res.body.data.updatedAt);
    });

    it('rejects missing required fields with 400 and field details', async () => {
      const res = await request(app).post('/api/incidents').send({
        title: 'DB timeout',
      });

      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.equal(res.body.message, 'Validation failed');
      assert.ok(Array.isArray(res.body.errors));
      const fields = res.body.errors.map((e) => e.field);
      assert.deepEqual(fields.sort(), ['category', 'description', 'serviceName']);
    });

    it('rejects invalid enum values and short strings (400)', async () => {
      const res = await request(app).post('/api/incidents').send({
        title: 'Hi',
        description: 'Too short',
        serviceName: 'billing',
        category: 'Database',
        priority: 'Urgent',
        status: 'Closed',
      });

      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.equal(res.body.errors.length, 4);
    });

    it('rejects malformed JSON body with 400', async () => {
      const res = await request(app)
        .post('/api/incidents')
        .set('Content-Type', 'application/json')
        .send('{"title": "broken json"');

      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.equal(res.body.message, 'Invalid JSON payload in request body');
    });
  });

  describe('GET /api/incidents & GET /api/incidents/stats', () => {
    beforeEach(async () => {
      await Incident.create({
        title: 'Redis cluster high memory',
        description: 'Memory usage exceeded 90 percent on primary cache shard.',
        serviceName: 'cache-redis',
        category: 'Infrastructure',
        priority: 'High',
        status: 'Open',
        assignedTo: 'Alice',
      });
      await Incident.create({
        title: 'Database replica lag (us-east)',
        description: 'Read replica lagging by 45 seconds during batch jobs.',
        serviceName: 'orders-db',
        category: 'Database',
        priority: 'Critical',
        status: 'In Progress',
        assignedTo: 'Bob',
      });
      await Incident.create({
        title: 'TLS certificate renewed',
        description: 'Automated cert rotation completed after brief warning.',
        serviceName: 'edge-proxy',
        category: 'Security',
        priority: 'Low',
        status: 'Resolved',
        assignedTo: 'Carol',
      });
    });

    it('lists all incidents sorted newest first (200)', async () => {
      const res = await request(app).get('/api/incidents');

      assert.equal(res.status, 200);
      assert.equal(res.headers['x-powered-by'], undefined);
      assert.equal(res.body.success, true);
      assert.equal(res.body.count, 3);
      assert.equal(res.body.data[0].title, 'TLS certificate renewed');
      assert.equal(res.body.data[2].title, 'Redis cluster high memory');
    });

    it('filters by title search (including regex characters), status, and priority', async () => {
      const searchRes = await request(app).get('/api/incidents?search=(us-east)');
      assert.equal(searchRes.status, 200);
      assert.equal(searchRes.body.count, 1);
      assert.equal(searchRes.body.data[0].serviceName, 'orders-db');

      const filterRes = await request(app).get(
        '/api/incidents?status=Open&priority=High'
      );
      assert.equal(filterRes.status, 200);
      assert.equal(filterRes.body.count, 1);
      assert.equal(filterRes.body.data[0].title, 'Redis cluster high memory');
    });

    it('rejects invalid query filter values and non-string search (400)', async () => {
      const res = await request(app).get('/api/incidents?status=Pending');
      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);

      const searchArrRes = await request(app).get('/api/incidents?search[]=a');
      assert.equal(searchArrRes.status, 400);
      assert.equal(searchArrRes.body.success, false);
    });

    it('returns accurate dashboard counts from /api/incidents/stats (200)', async () => {
      const res = await request(app).get('/api/incidents/stats');

      assert.equal(res.status, 200);
      assert.equal(res.headers['x-powered-by'], undefined);
      assert.equal(res.body.success, true);
      assert.deepEqual(res.body.data, {
        total: 3,
        open: 1,
        inProgress: 1,
        resolved: 1,
      });
    });
  });

  describe('GET /api/incidents/:id', () => {
    it('fetches a single incident by ID (200)', async () => {
      const created = await Incident.create({
        title: 'API rate limiter misconfigured',
        description: 'Public endpoints throttling valid enterprise clients.',
        serviceName: 'api-gateway',
        category: 'Network',
        priority: 'High',
        status: 'Open',
      });

      const res = await request(app).get(`/api/incidents/${created._id}`);

      assert.equal(res.status, 200);
      assert.equal(res.headers['x-powered-by'], undefined);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.title, 'API rate limiter misconfigured');
    });

    it('returns 400 for malformed ObjectId and 404 for unknown ID', async () => {
      const badIdRes = await request(app).get('/api/incidents/not-an-object-id');
      assert.equal(badIdRes.status, 400);

      const missingId = new mongoose.Types.ObjectId().toString();
      const missingRes = await request(app).get(`/api/incidents/${missingId}`);
      assert.equal(missingRes.status, 404);
      assert.equal(missingRes.body.message, 'Incident not found');
    });
  });

  describe('PUT /api/incidents/:id', () => {
    it('updates an existing incident and refreshes updatedAt (200)', async () => {
      const created = await Incident.create({
        title: 'Worker queue backlog',
        description: 'Email notification workers falling behind schedule.',
        serviceName: 'notifier-worker',
        category: 'Application',
        priority: 'Medium',
        status: 'Open',
      });

      const res = await request(app)
        .put(`/api/incidents/${created._id}`)
        .send({
          status: 'In Progress',
          priority: 'High',
          assignedTo: 'DevOps On-Call',
        });

      assert.equal(res.status, 200);
      assert.equal(res.headers['x-powered-by'], undefined);
      assert.equal(res.body.success, true);
      assert.equal(res.body.data.status, 'In Progress');
      assert.equal(res.body.data.priority, 'High');
      assert.equal(res.body.data.assignedTo, 'DevOps On-Call');
      assert.notEqual(res.body.data.updatedAt, created.updatedAt.toISOString());

      const clearAssigneeRes = await request(app)
        .put(`/api/incidents/${created._id}`)
        .send({ assignedTo: '   ' });
      assert.equal(clearAssigneeRes.status, 200);
      assert.equal(clearAssigneeRes.body.data.assignedTo, 'Unassigned');
    });

    it('rejects empty update body (400) and non-existent ID (404)', async () => {
      const created = await Incident.create({
        title: 'S3 upload slowness',
        description: 'Multipart uploads timing out on large attachments.',
        serviceName: 'storage-api',
        category: 'Infrastructure',
      });

      const emptyRes = await request(app)
        .put(`/api/incidents/${created._id}`)
        .send({});
      assert.equal(emptyRes.status, 400);

      const missingId = new mongoose.Types.ObjectId().toString();
      const missingRes = await request(app)
        .put(`/api/incidents/${missingId}`)
        .send({ status: 'Resolved' });
      assert.equal(missingRes.status, 404);
    });
  });

  describe('DELETE /api/incidents/:id', () => {
    it('deletes an incident (200) and returns 404 afterwards', async () => {
      const created = await Incident.create({
        title: 'DNS resolution intermittent',
        description: 'CoreDNS pods restarting across worker node pool.',
        serviceName: 'kube-dns',
        category: 'Network',
      });

      const deleteRes = await request(app).delete(`/api/incidents/${created._id}`);
      assert.equal(deleteRes.status, 200);
      assert.equal(deleteRes.body.success, true);
      assert.equal(deleteRes.body.data.id, created._id.toString());

      const getRes = await request(app).get(`/api/incidents/${created._id}`);
      assert.equal(getRes.status, 404);
    });

    it('returns 400 for invalid ID and 404 for missing ID', async () => {
      const badRes = await request(app).delete('/api/incidents/invalid-id');
      assert.equal(badRes.status, 400);

      const missingId = new mongoose.Types.ObjectId().toString();
      const missingRes = await request(app).delete(`/api/incidents/${missingId}`);
      assert.equal(missingRes.status, 404);
    });
  });

  describe('Centralized error handling & DB configuration', () => {
    it('returns 404 for unknown routes', async () => {
      const res = await request(app).get('/api/unknown-endpoint');
      assert.equal(res.status, 404);
      assert.equal(res.body.success, false);
    });

    it('formats Mongoose ValidationError and CastError as 400 responses', () => {
      const mockRes = () => {
        const res = { statusCode: 200, payload: null };
        res.status = (code) => {
          res.statusCode = code;
          return res;
        };
        res.json = (body) => {
          res.payload = body;
          return res;
        };
        return res;
      };

      const validationRes = mockRes();
      const invalidDoc = new Incident({});
      const mongooseErr = invalidDoc.validateSync();
      errorHandler(mongooseErr, {}, validationRes, () => {});
      assert.equal(validationRes.statusCode, 400);
      assert.equal(validationRes.payload.message, 'Validation failed');
      assert.ok(validationRes.payload.errors.length > 0);

      const castRes = mockRes();
      const castErr = new mongoose.Error.CastError('ObjectId', 'bad-id', '_id');
      errorHandler(castErr, {}, castRes, () => {});
      assert.equal(castRes.statusCode, 400);
      assert.equal(castRes.payload.message, 'Invalid _id: bad-id');
    });

    it('throws a clear error when MONGO_URI is missing', async () => {
      await assert.rejects(
        () => connectDB(''),
        /MONGO_URI environment variable is required/
      );
    });
  });
});
