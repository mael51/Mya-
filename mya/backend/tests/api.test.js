const request = require('supertest');
const { createApp } = require('../index');

const { app, db } = createApp(':memory:');

describe('API Endpoints', () => {
  beforeAll((done) => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT
    )`, done);
  });

  beforeEach((done) => {
    db.run('DELETE FROM users', done);
  });

  afterAll((done) => {
    db.close(done);
  });

  describe('GET /', () => {
    it('should return a welcome message', async () => {
      const res = await request(app).get('/');
      expect(res.statusCode).toEqual(200);
      expect(res.text).toBe('Hello from Mya Backend with Express!');
    });
  });

  describe('POST /api/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });
      expect(res.statusCode).toEqual(201);
      expect(res.body).toHaveProperty('id');
    });

    it('should not register a user with an existing email', async () => {
      await request(app)
        .post('/api/register')
        .send({
          email: 'test2@example.com',
          password: 'password123',
        });
      const res = await request(app)
        .post('/api/register')
        .send({
          email: 'test2@example.com',
          password: 'password123',
        });
      expect(res.statusCode).toEqual(409);
      expect(res.body).toHaveProperty('error', 'Email already exists');
    });
  });

  describe('POST /api/login', () => {
    it('should log in an existing user', async () => {
        await request(app)
            .post('/api/register')
            .send({
                email: 'login@example.com',
                password: 'password123',
            });
      const res = await request(app)
        .post('/api/login')
        .send({
          email: 'login@example.com',
          password: 'password123',
        });
      expect(res.statusCode).toEqual(200);
      expect(res.body).toHaveProperty('message', 'Login successful');
    });

    it('should not log in a user with incorrect credentials', async () => {
        await request(app)
            .post('/api/register')
            .send({
                email: 'test@example.com',
                password: 'password123',
            });
      const res = await request(app)
        .post('/api/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword',
        });
      expect(res.statusCode).toEqual(401);
      expect(res.body).toHaveProperty('error', 'Invalid credentials');
    });
  });
});
