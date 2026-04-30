// test/unit/controllers/UserController.test.js
const sinon = require('sinon');
const { expect } = require('chai');

// Mô phỏng (mock) đối tượng `res` (response) của Sails
const buildRes = () => {
  return {
    ok: sinon.spy(),      // Tạo spy để kiểm tra xem hàm `res.ok()` có được gọi không
    serverError: sinon.spy()
  };
};

describe('UserController', () => {
  let sandbox;
  let req, res;

  // Chạy trước mỗi test case để tạo môi trường sạch
  beforeEach(() => {
    sandbox = sinon.createSandbox();
    req = {};              // Giả lập request
    res = buildRes();      // Giả lập response
  });

  // Chạy sau mỗi test case để dọn dẹp, tránh ảnh hưởng test khác
  afterEach(() => {
    sandbox.restore();
  });

  describe('find()', () => {

    it('should return user list with status 200', async () => {
      // 1. Stub (thay thế) phương thức find của model User
      const fakeUsers = [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }];
      const findStub = sandbox.stub(User, 'find').resolves(fakeUsers);

      // 2. Gọi controller
      await UserController.find(req, res);

      // 3. Kiểm tra kết quả
      expect(findStub.calledOnce).to.be.true;
      expect(res.ok.calledOnce).to.be.true;
      expect(res.ok.calledWith(fakeUsers)).to.be.true;
    });

    it('should return 500 when database error', async () => {
      // 1. Stub để giả lập lỗi database
      const dbError = new Error('Database connection failed');
      sandbox.stub(User, 'find').rejects(dbError);

      // 2. Gọi controller
      await UserController.find(req, res);

      // 3. Kiểm tra kết quả xử lý lỗi
      expect(res.serverError.calledOnce).to.be.true;
    });
  });
});