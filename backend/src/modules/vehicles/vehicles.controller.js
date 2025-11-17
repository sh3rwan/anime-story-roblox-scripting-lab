import vehiclesService from './vehicles.service.js';

class VehiclesController {
  async getAll(req, res, next) {
    try {
      const vehicles = await vehiclesService.getAll(req.query);
      res.json({ vehicles });
    } catch (error) {
      next(error);
    }
  }
  
  async getById(req, res, next) {
    try {
      const vehicle = await vehiclesService.getById(req.params.id);
      res.json({ vehicle });
    } catch (error) {
      next(error);
    }
  }
  
  async create(req, res, next) {
    try {
      const vehicle = await vehiclesService.create(req.body);
      res.status(201).json({ vehicle });
    } catch (error) {
      next(error);
    }
  }
  
  async update(req, res, next) {
    try {
      const vehicle = await vehiclesService.update(req.params.id, req.body);
      res.json({ vehicle });
    } catch (error) {
      next(error);
    }
  }
  
  async delete(req, res, next) {
    try {
      const result = await vehiclesService.delete(req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
  
  async checkAvailability(req, res, next) {
    try {
      const { vehicleId, startDate, endDate } = req.query;
      const isAvailable = await vehiclesService.checkAvailability(
        vehicleId,
        new Date(startDate),
        new Date(endDate)
      );
      res.json({ available: isAvailable });
    } catch (error) {
      next(error);
    }
  }
  
  async getAvailable(req, res, next) {
    try {
      const { startDate, endDate } = req.query;
      const vehicles = await vehiclesService.getAvailableVehicles(startDate, endDate);
      res.json({ vehicles });
    } catch (error) {
      next(error);
    }
  }
}

export default new VehiclesController();
