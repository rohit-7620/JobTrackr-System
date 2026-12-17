const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app'); // We'll create this
const User = require('../models/User');

describe('Auth Endpoints', () => {
  describe('POST /api/v1/auth/register', () => {
    describe('Success Cases', () => {
      it('should register a new user with valid data', async () => {
        const userData = {
          name: 'John Doe',
          email: 'john@example.com',
          password: 'password123',
        };

        const res = await request(app)
          .post('/api/v1/auth/register')
          .send(userData)
          .expect('Content-Type', /json/)
          .expect(201);

        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('user');
        expect(res.body.data).toHaveProperty('token');
        expect(res.body.data.user.name).toBe(userData.name);
        expect(res.body.data.user.email).toBe(userData.email);
        expect(res.body.data.user).not.toHaveProperty('password');
        expect(typeof res.body.data.token).toBe('string');

        // Verify user was created in database
        const user = await User.findOne({ email: userData.email });
        expect(user).toBeTruthy();
        expect(user.name).toBe(userData.name);
      });

      it('should hash the password before saving', async () => {
        const userData = {
          name: 'Jane Doe',
          email: 'jane@example.com',
          password: 'password123',
        };

        await request(app)
          .post('/api/v1/auth/register')
          .send(userData)
          .expect(201);

        const user = await User.findOne({ email: userData.email }).select(
          '+password'
        );
        expect(user.password).not.toBe(userData.password);
        expect(user.password).toMatch(/^\$2[aby]\$/); // bcrypt hash format
      });

      it('should normalize email to lowercase', async () => {
        const userData = {
          name: 'Test User',
          email: 'TEST@EXAMPLE.COM',
          password: 'password123',
        };

        const res = await request(app)
          .post('/api/v1/auth/register')
          .send(userData)
          .expect(201);

        expect(res.body.data.user.email).toBe('test@example.com');
      });
    });

    describe('Validation Failures', () => {
      it('should fail with missing name', async () => {
        const res = await request(app)
          .post('/api/v1/auth/register')
          .send({
            email: 'test@example.com',
            password: 'password123',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.error).toBe('Validation failed');
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'name',
              message: 'Name is required',
            }),
          ])
        );
      });

      it('should fail with missing email', async () => {
        const res = await request(app)
          .post('/api/v1/auth/register')
          .send({
            name: 'John Doe',
            password: 'password123',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'email',
            }),
          ])
        );
      });

      it('should fail with missing password', async () => {
        const res = await request(app)
          .post('/api/v1/auth/register')
          .send({
            name: 'John Doe',
            email: 'john@example.com',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'password',
              message: 'Password is required',
            }),
          ])
        );
      });

      it('should fail with invalid email format', async () => {
        const res = await request(app)
          .post('/api/v1/auth/register')
          .send({
            name: 'John Doe',
            email: 'invalid-email',
            password: 'password123',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'email',
              message: 'Please provide a valid email',
            }),
          ])
        );
      });

      it('should fail with password less than 6 characters', async () => {
        const res = await request(app)
          .post('/api/v1/auth/register')
          .send({
            name: 'John Doe',
            email: 'john@example.com',
            password: '12345',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'password',
              message: 'Password must be at least 6 characters',
            }),
          ])
        );
      });

      it('should fail with name too short', async () => {
        const res = await request(app)
          .post('/api/v1/auth/register')
          .send({
            name: 'J',
            email: 'john@example.com',
            password: 'password123',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'name',
              message: 'Name must be between 2 and 50 characters',
            }),
          ])
        );
      });

      it('should fail with duplicate email', async () => {
        const userData = {
          name: 'John Doe',
          email: 'john@example.com',
          password: 'password123',
        };

        // Register first user
        await request(app).post('/api/v1/auth/register').send(userData);

        // Try to register with same email
        const res = await request(app)
          .post('/api/v1/auth/register')
          .send(userData)
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.error).toMatch(/already exists/i);
      });
    });
  });

  describe('POST /api/v1/auth/login', () => {
    // Helper to create a test user
    const createTestUser = async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };

      await request(app).post('/api/v1/auth/register').send(userData);

      return userData;
    };

    describe('Success Cases', () => {
      it('should login with valid credentials', async () => {
        const userData = await createTestUser();

        const res = await request(app)
          .post('/api/v1/auth/login')
          .send({
            email: userData.email,
            password: userData.password,
          })
          .expect(200);

        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('user');
        expect(res.body.data).toHaveProperty('token');
        expect(res.body.data.user.email).toBe(userData.email);
        expect(typeof res.body.data.token).toBe('string');
      });

      it('should login with email in different case', async () => {
        await createTestUser();

        const res = await request(app)
          .post('/api/v1/auth/login')
          .send({
            email: 'TEST@EXAMPLE.COM',
            password: 'password123',
          })
          .expect(200);

        expect(res.body.success).toBe(true);
      });
    });

    describe('Validation Failures', () => {
      it('should fail with missing email', async () => {
        const res = await request(app)
          .post('/api/v1/auth/login')
          .send({
            password: 'password123',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'email',
            }),
          ])
        );
      });

      it('should fail with missing password', async () => {
        const res = await request(app)
          .post('/api/v1/auth/login')
          .send({
            email: 'test@example.com',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'password',
            }),
          ])
        );
      });

      it('should fail with invalid email format', async () => {
        const res = await request(app)
          .post('/api/v1/auth/login')
          .send({
            email: 'invalid-email',
            password: 'password123',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
      });
    });

    describe('Authentication Failures', () => {
      it('should fail with non-existent email', async () => {
        const res = await request(app)
          .post('/api/v1/auth/login')
          .send({
            email: 'nonexistent@example.com',
            password: 'password123',
          })
          .expect(401);

        expect(res.body.success).toBe(false);
        expect(res.body.error).toBe('Invalid credentials');
      });

      it('should fail with incorrect password', async () => {
        await createTestUser();

        const res = await request(app)
          .post('/api/v1/auth/login')
          .send({
            email: 'test@example.com',
            password: 'wrongpassword',
          })
          .expect(401);

        expect(res.body.success).toBe(false);
        expect(res.body.error).toBe('Invalid credentials');
      });
    });
  });

  describe('GET /api/v1/auth/me', () => {
    // Helper to register and login a user
    const registerAndLogin = async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(userData);

      return res.body.data.token;
    };

    describe('Success Cases', () => {
      it('should return current user with valid token', async () => {
        const token = await registerAndLogin();

        const res = await request(app)
          .get('/api/v1/auth/me')
          .set('Authorization', `Bearer ${token}`)
          .expect(200);

        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('id');
        expect(res.body.data).toHaveProperty('name');
        expect(res.body.data).toHaveProperty('email');
        expect(res.body.data).toHaveProperty('createdAt');
        expect(res.body.data).not.toHaveProperty('password');
      });
    });

    describe('Unauthorized Access', () => {
      it('should fail without token', async () => {
        const res = await request(app).get('/api/v1/auth/me').expect(401);

        expect(res.body.success).toBe(false);
        expect(res.body.error).toMatch(/no token/i);
      });

      it('should fail with invalid token', async () => {
        const res = await request(app)
          .get('/api/v1/auth/me')
          .set('Authorization', 'Bearer invalid-token-here')
          .expect(401);

        expect(res.body.success).toBe(false);
        expect(res.body.error).toMatch(/invalid token/i);
      });

      it('should fail with malformed authorization header', async () => {
        const res = await request(app)
          .get('/api/v1/auth/me')
          .set('Authorization', 'InvalidFormat token')
          .expect(401);

        expect(res.body.success).toBe(false);
      });

      it('should fail with missing Bearer prefix', async () => {
        const token = await registerAndLogin();

        const res = await request(app)
          .get('/api/v1/auth/me')
          .set('Authorization', token) // Missing "Bearer "
          .expect(401);

        expect(res.body.success).toBe(false);
      });
    });
  });
});
