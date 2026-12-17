const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/User');
const Application = require('../models/Application');

describe('Application Endpoints', () => {
  let authToken;
  let userId;
  let otherUserToken;
  let otherUserId;

  // Helper: Register and login a user
  const createAuthenticatedUser = async (
    email = 'test@example.com',
    name = 'Test User'
  ) => {
    const userData = {
      name,
      email,
      password: 'password123',
    };

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(userData);

    return {
      token: res.body.data.token,
      userId: res.body.data.user.id,
    };
  };

  // Helper: Create a test application
  const createTestApplication = async (token, overrides = {}) => {
    const applicationData = {
      company: 'Test Corp',
      role: 'Software Engineer',
      status: 'Wishlist',
      ...overrides,
    };

    const res = await request(app)
      .post('/api/v1/applications')
      .set('Authorization', `Bearer ${token}`)
      .send(applicationData);

    return res.body.data;
  };

  // Setup: Create authenticated users before each test
  beforeEach(async () => {
    const user = await createAuthenticatedUser();
    authToken = user.token;
    userId = user.userId;

    const otherUser = await createAuthenticatedUser(
      'other@example.com',
      'Other User'
    );
    otherUserToken = otherUser.token;
    otherUserId = otherUser.userId;
  });

  describe('POST /api/v1/applications', () => {
    describe('Success Cases', () => {
      it('should create application with required fields only', async () => {
        const applicationData = {
          company: 'Google',
          role: 'Software Engineer',
        };

        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .send(applicationData)
          .expect(201);

        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('_id');
        expect(res.body.data.company).toBe(applicationData.company);
        expect(res.body.data.role).toBe(applicationData.role);
        expect(res.body.data.status).toBe('Wishlist'); // Default status
        expect(res.body.data.userId).toBeTruthy();
      });

      it('should create application with all fields', async () => {
        const applicationData = {
          company: 'Microsoft',
          role: 'Senior Engineer',
          jobLink: 'https://careers.microsoft.com/job/123',
          location: 'Seattle, WA',
          salary: '$150k - $200k',
          status: 'Applied',
          appliedDate: '2024-01-15',
          interviewDate: '2024-02-01',
          notes: 'Exciting opportunity',
        };

        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .send(applicationData)
          .expect(201);

        expect(res.body.success).toBe(true);
        expect(res.body.data.company).toBe(applicationData.company);
        expect(res.body.data.jobLink).toBe(applicationData.jobLink);
        expect(res.body.data.salary).toBe(applicationData.salary);
      });

      it('should trim whitespace from string fields', async () => {
        const applicationData = {
          company: '  Trimmed Corp  ',
          role: '  Developer  ',
        };

        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .send(applicationData)
          .expect(201);

        expect(res.body.data.company).toBe('Trimmed Corp');
        expect(res.body.data.role).toBe('Developer');
      });
    });

    describe('Validation Failures', () => {
      it('should fail without company', async () => {
        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            role: 'Engineer',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'company',
              message: 'Company name is required',
            }),
          ])
        );
      });

      it('should fail without role', async () => {
        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            company: 'Test Corp',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'role',
              message: 'Job role is required',
            }),
          ])
        );
      });

      it('should fail with empty strings for required fields', async () => {
        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            company: '   ',
            role: '',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors.length).toBeGreaterThan(0);
      });

      it('should fail with invalid status', async () => {
        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            company: 'Test Corp',
            role: 'Engineer',
            status: 'InvalidStatus',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'status',
            }),
          ])
        );
      });

      it('should fail with invalid URL', async () => {
        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            company: 'Test Corp',
            role: 'Engineer',
            jobLink: 'not-a-valid-url',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
      });

      it('should fail with invalid date format', async () => {
        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            company: 'Test Corp',
            role: 'Engineer',
            appliedDate: '12/25/2024', // Not ISO format
          })
          .expect(400);

        expect(res.body.success).toBe(false);
      });

      it('should fail with company name exceeding max length', async () => {
        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            company: 'A'.repeat(101), // 101 characters
            role: 'Engineer',
          })
          .expect(400);

        expect(res.body.success).toBe(false);
      });

      it('should fail with notes exceeding max length', async () => {
        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            company: 'Test Corp',
            role: 'Engineer',
            notes: 'A'.repeat(1001), // 1001 characters
          })
          .expect(400);

        expect(res.body.success).toBe(false);
      });
    });

    describe('Unauthorized Access', () => {
      it('should fail without authentication token', async () => {
        const res = await request(app)
          .post('/api/v1/applications')
          .send({
            company: 'Test Corp',
            role: 'Engineer',
          })
          .expect(401);

        expect(res.body.success).toBe(false);
      });

      it('should fail with invalid token', async () => {
        const res = await request(app)
          .post('/api/v1/applications')
          .set('Authorization', 'Bearer invalid-token')
          .send({
            company: 'Test Corp',
            role: 'Engineer',
          })
          .expect(401);

        expect(res.body.success).toBe(false);
      });
    });
  });

  describe('GET /api/v1/applications', () => {
    describe('Success Cases', () => {
      it('should return empty array when no applications exist', async () => {
        const res = await request(app)
          .get('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.success).toBe(true);
        expect(res.body.count).toBe(0);
        expect(res.body.data).toEqual([]);
      });

      it('should return all user applications', async () => {
        // Create 3 applications
        await createTestApplication(authToken, { company: 'Google' });
        await createTestApplication(authToken, { company: 'Microsoft' });
        await createTestApplication(authToken, { company: 'Amazon' });

        const res = await request(app)
          .get('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.success).toBe(true);
        expect(res.body.count).toBe(3);
        expect(res.body.data).toHaveLength(3);
      });

      it('should only return current user applications', async () => {
        // Create apps for both users
        await createTestApplication(authToken);
        await createTestApplication(authToken);
        await createTestApplication(otherUserToken);

        const res = await request(app)
          .get('/api/v1/applications')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.count).toBe(2);
      });

      it('should filter by status', async () => {
        await createTestApplication(authToken, { status: 'Wishlist' });
        await createTestApplication(authToken, { status: 'Applied' });
        await createTestApplication(authToken, { status: 'Applied' });

        const res = await request(app)
          .get('/api/v1/applications?status=Applied')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.count).toBe(2);
        res.body.data.forEach((app) => {
          expect(app.status).toBe('Applied');
        });
      });

      it('should search by company name', async () => {
        await createTestApplication(authToken, { company: 'Google' });
        await createTestApplication(authToken, { company: 'Microsoft' });
        await createTestApplication(authToken, { company: 'Google LLC' });

        const res = await request(app)
          .get('/api/v1/applications?search=Google')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.count).toBe(2);
      });

      it('should sort applications', async () => {
        await createTestApplication(authToken, { company: 'Zebra Corp' });
        await createTestApplication(authToken, { company: 'Apple Inc' });
        await createTestApplication(authToken, { company: 'Microsoft' });

        const res = await request(app)
          .get('/api/v1/applications?sortBy=company&order=asc')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.data[0].company).toBe('Apple Inc');
        expect(res.body.data[2].company).toBe('Zebra Corp');
      });
    });

    describe('Validation Failures', () => {
      it('should fail with invalid status filter', async () => {
        const res = await request(app)
          .get('/api/v1/applications?status=InvalidStatus')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(400);

        expect(res.body.success).toBe(false);
      });

      it('should fail with invalid sortBy field', async () => {
        const res = await request(app)
          .get('/api/v1/applications?sortBy=invalidField')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(400);

        expect(res.body.success).toBe(false);
      });

      it('should fail with invalid order value', async () => {
        const res = await request(app)
          .get('/api/v1/applications?order=random')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(400);

        expect(res.body.success).toBe(false);
      });
    });

    describe('Unauthorized Access', () => {
      it('should fail without authentication token', async () => {
        const res = await request(app)
          .get('/api/v1/applications')
          .expect(401);

        expect(res.body.success).toBe(false);
      });
    });
  });

  describe('GET /api/v1/applications/:id', () => {
    describe('Success Cases', () => {
      it('should return single application', async () => {
        const app = await createTestApplication(authToken);

        const res = await request(app)
          .get(`/api/v1/applications/${app._id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.success).toBe(true);
        expect(res.body.data._id).toBe(app._id);
        expect(res.body.data.company).toBe(app.company);
      });
    });

    describe('Authorization Failures', () => {
      it('should fail when accessing another user application', async () => {
        const app = await createTestApplication(otherUserToken);

        const res = await request(app)
          .get(`/api/v1/applications/${app._id}`)
          .set('Authorization', `Bearer ${authToken}`) // Different user
          .expect(403);

        expect(res.body.success).toBe(false);
        expect(res.body.error).toMatch(/not authorized/i);
      });
    });

    describe('Validation Failures', () => {
      it('should fail with invalid MongoDB ID format', async () => {
        const res = await request(app)
          .get('/api/v1/applications/invalid-id-format')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'id',
              message: 'Invalid application ID',
            }),
          ])
        );
      });

      it('should fail with non-existent application ID', async () => {
        const fakeId = new mongoose.Types.ObjectId();

        const res = await request(app)
          .get(`/api/v1/applications/${fakeId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(404);

        expect(res.body.success).toBe(false);
        expect(res.body.error).toMatch(/not found/i);
      });
    });

    describe('Unauthorized Access', () => {
      it('should fail without authentication token', async () => {
        const fakeId = new mongoose.Types.ObjectId();

        const res = await request(app)
          .get(`/api/v1/applications/${fakeId}`)
          .expect(401);

        expect(res.body.success).toBe(false);
      });
    });
  });

  describe('PUT /api/v1/applications/:id', () => {
    describe('Success Cases', () => {
      it('should update application fields', async () => {
        const app = await createTestApplication(authToken);

        const updateData = {
          company: 'Updated Corp',
          status: 'Applied',
          salary: '$120k',
        };

        const res = await request(app)
          .put(`/api/v1/applications/${app._id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send(updateData)
          .expect(200);

        expect(res.body.success).toBe(true);
        expect(res.body.data.company).toBe(updateData.company);
        expect(res.body.data.status).toBe(updateData.status);
        expect(res.body.data.salary).toBe(updateData.salary);
      });

      it('should update only provided fields', async () => {
        const app = await createTestApplication(authToken, {
          company: 'Original Corp',
          role: 'Original Role',
        });

        const res = await request(app)
          .put(`/api/v1/applications/${app._id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ company: 'New Corp' })
          .expect(200);

        expect(res.body.data.company).toBe('New Corp');
        expect(res.body.data.role).toBe('Original Role'); // Unchanged
      });
    });

    describe('Authorization Failures', () => {
      it('should fail when updating another user application', async () => {
        const app = await createTestApplication(otherUserToken);

        const res = await request(app)
          .put(`/api/v1/applications/${app._id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ company: 'Hacked Corp' })
          .expect(403);

        expect(res.body.success).toBe(false);
        expect(res.body.error).toMatch(/not authorized/i);
      });

      it('should prevent userId modification', async () => {
        const app = await createTestApplication(authToken);

        const res = await request(app)
          .put(`/api/v1/applications/${app._id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ userId: otherUserId })
          .expect(400);

        expect(res.body.success).toBe(false);
        expect(res.body.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              message: 'Cannot modify userId',
            }),
          ])
        );
      });
    });

    describe('Validation Failures', () => {
      it('should fail with invalid status', async () => {
        const app = await createTestApplication(authToken);

        const res = await request(app)
          .put(`/api/v1/applications/${app._id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ status: 'InvalidStatus' })
          .expect(400);

        expect(res.body.success).toBe(false);
      });

      it('should fail with empty required fields', async () => {
        const app = await createTestApplication(authToken);

        const res = await request(app)
          .put(`/api/v1/applications/${app._id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ company: '   ' })
          .expect(400);

        expect(res.body.success).toBe(false);
      });

      it('should fail with non-existent application', async () => {
        const fakeId = new mongoose.Types.ObjectId();

        const res = await request(app)
          .put(`/api/v1/applications/${fakeId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ company: 'New Corp' })
          .expect(404);

        expect(res.body.success).toBe(false);
      });
    });

    describe('Unauthorized Access', () => {
      it('should fail without authentication token', async () => {
        const fakeId = new mongoose.Types.ObjectId();

        const res = await request(app)
          .put(`/api/v1/applications/${fakeId}`)
          .send({ company: 'New Corp' })
          .expect(401);

        expect(res.body.success).toBe(false);
      });
    });
  });

  describe('DELETE /api/v1/applications/:id', () => {
    describe('Success Cases', () => {
      it('should delete application', async () => {
        const app = await createTestApplication(authToken);

        const res = await request(app)
          .delete(`/api/v1/applications/${app._id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.success).toBe(true);
        expect(res.body.message).toMatch(/deleted/i);

        // Verify deletion
        const checkRes = await request(app)
          .get(`/api/v1/applications/${app._id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(404);
      });
    });

    describe('Authorization Failures', () => {
      it('should fail when deleting another user application', async () => {
        const app = await createTestApplication(otherUserToken);

        const res = await request(app)
          .delete(`/api/v1/applications/${app._id}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(403);

        expect(res.body.success).toBe(false);
        expect(res.body.error).toMatch(/not authorized/i);
      });
    });

    describe('Validation Failures', () => {
      it('should fail with invalid ID format', async () => {
        const res = await request(app)
          .delete('/api/v1/applications/invalid-id')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(400);

        expect(res.body.success).toBe(false);
      });

      it('should fail with non-existent application', async () => {
        const fakeId = new mongoose.Types.ObjectId();

        const res = await request(app)
          .delete(`/api/v1/applications/${fakeId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(404);

        expect(res.body.success).toBe(false);
      });
    });

    describe('Unauthorized Access', () => {
      it('should fail without authentication token', async () => {
        const fakeId = new mongoose.Types.ObjectId();

        const res = await request(app)
          .delete(`/api/v1/applications/${fakeId}`)
          .expect(401);

        expect(res.body.success).toBe(false);
      });
    });
  });

  describe('GET /api/v1/applications/stats', () => {
    describe('Success Cases', () => {
      it('should return stats with no applications', async () => {
        const res = await request(app)
          .get('/api/v1/applications/stats')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.success).toBe(true);
        expect(res.body.data).toEqual({
          Wishlist: 0,
          Applied: 0,
          Interview: 0,
          Offer: 0,
          Rejected: 0,
          total: 0,
        });
      });

      it('should return correct stats', async () => {
        await createTestApplication(authToken, { status: 'Wishlist' });
        await createTestApplication(authToken, { status: 'Wishlist' });
        await createTestApplication(authToken, { status: 'Applied' });
        await createTestApplication(authToken, { status: 'Interview' });
        await createTestApplication(authToken, { status: 'Rejected' });

        const res = await request(app)
          .get('/api/v1/applications/stats')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.data).toEqual({
          Wishlist: 2,
          Applied: 1,
          Interview: 1,
          Offer: 0,
          Rejected: 1,
          total: 5,
        });
      });

      it('should only count current user applications', async () => {
        await createTestApplication(authToken, { status: 'Applied' });
        await createTestApplication(otherUserToken, { status: 'Applied' });
        await createTestApplication(otherUserToken, { status: 'Applied' });

        const res = await request(app)
          .get('/api/v1/applications/stats')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.data.Applied).toBe(1);
        expect(res.body.data.total).toBe(1);
      });
    });

    describe('Unauthorized Access', () => {
      it('should fail without authentication token', async () => {
        const res = await request(app)
          .get('/api/v1/applications/stats')
          .expect(401);

        expect(res.body.success).toBe(false);
      });
    });
  });

  describe('GET /api/v1/applications/upcoming', () => {
    describe('Success Cases', () => {
      it('should return empty array with no upcoming interviews', async () => {
        const res = await request(app)
          .get('/api/v1/applications/upcoming')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.success).toBe(true);
        expect(res.body.count).toBe(0);
        expect(res.body.data).toEqual([]);
      });

      it('should return interviews within next 7 days', async () => {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 6);

        await createTestApplication(authToken, {
          interviewDate: tomorrow.toISOString(),
        });
        await createTestApplication(authToken, {
          interviewDate: nextWeek.toISOString(),
        });

        const res = await request(app)
          .get('/api/v1/applications/upcoming')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.count).toBe(2);
      });

      it('should not return past interviews', async () => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        await createTestApplication(authToken, {
          interviewDate: yesterday.toISOString(),
        });

        const res = await request(app)
          .get('/api/v1/applications/upcoming')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.count).toBe(0);
      });

      it('should not return interviews more than 7 days away', async () => {
        const tenDaysAway = new Date();
        tenDaysAway.setDate(tenDaysAway.getDate() + 10);

        await createTestApplication(authToken, {
          interviewDate: tenDaysAway.toISOString(),
        });

        const res = await request(app)
          .get('/api/v1/applications/upcoming')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(res.body.count).toBe(0);
      });
    });

    describe('Unauthorized Access', () => {
      it('should fail without authentication token', async () => {
        const res = await request(app)
          .get('/api/v1/applications/upcoming')
          .expect(401);

        expect(res.body.success).toBe(false);
      });
    });
  });
});
