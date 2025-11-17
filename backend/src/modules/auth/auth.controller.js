import authService from './auth.service.js';

class AuthController {
  async register(req, res, next) {
    try {
      const user = await authService.register(req.body);
      res.status(201).json({ user });
    } catch (error) {
      next(error);
    }
  }
  
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
  
  async getProfile(req, res, next) {
    try {
      res.json({ user: req.user });
    } catch (error) {
      next(error);
    }
  }
  
  async changePassword(req, res, next) {
    try {
      const { oldPassword, newPassword } = req.body;
      const result = await authService.changePassword(
        req.user.id,
        oldPassword,
        newPassword
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
  
  async getUsers(req, res, next) {
    try {
      const users = await authService.getUsers();
      res.json({ users });
    } catch (error) {
      next(error);
    }
  }
  
  async updateUser(req, res, next) {
    try {
      const { id } = req.params;
      const user = await authService.updateUser(id, req.body);
      res.json({ user });
    } catch (error) {
      next(error);
    }
  }
  
  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;
      const result = await authService.deleteUser(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();
