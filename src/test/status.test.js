// jest.mock('../utils/Jwt', () => ({
//   verifyRefresh: jest.fn()
// }));

// const { verifyRefresh } = require('../utils/Jwt');
// const request = require('supertest');
// const app = require('../server');

// describe('Auth Status API', () => {

//   test('should return true for valid token', async () => {
//     verifyRefresh.mockReturnValue({ userId: 1 });

//     const res = await request(app)
//       .get('/api/auth/status')
//       .set('Cookie', ['rt=validtoken']);

//     expect(res.body.isAuthenticated).toBe(true);
//   });

// });