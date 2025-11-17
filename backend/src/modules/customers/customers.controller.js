import customersService from './customers.service.js';

class CustomersController {
  async getAll(req, res, next) {
    try {
      const customers = await customersService.getAll(req.query);
      res.json({ customers });
    } catch (error) {
      next(error);
    }
  }
  
  async getById(req, res, next) {
    try {
      const customer = await customersService.getById(req.params.id);
      res.json({ customer });
    } catch (error) {
      next(error);
    }
  }
  
  async searchByPhone(req, res, next) {
    try {
      const customers = await customersService.searchByPhone(req.query.phone);
      res.json({ customers });
    } catch (error) {
      next(error);
    }
  }
  
  async searchByPassport(req, res, next) {
    try {
      const customer = await customersService.searchByPassport(req.query.passport);
      res.json({ customer });
    } catch (error) {
      next(error);
    }
  }
  
  async create(req, res, next) {
    try {
      const customer = await customersService.create(req.body);
      res.status(201).json({ customer });
    } catch (error) {
      next(error);
    }
  }
  
  async update(req, res, next) {
    try {
      const customer = await customersService.update(req.params.id, req.body);
      res.json({ customer });
    } catch (error) {
      next(error);
    }
  }
  
  async delete(req, res, next) {
    try {
      const result = await customersService.delete(req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
  
  async getRentalHistory(req, res, next) {
    try {
      const contracts = await customersService.getRentalHistory(req.params.id);
      res.json({ contracts });
    } catch (error) {
      next(error);
    }
  }
}

export default new CustomersController();
