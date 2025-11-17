import depositsService from './deposits.service.js';

class DepositsController {
  async getAll(req, res, next) {
    try {
      const deposits = await depositsService.getAll(req.query);
      res.json({ deposits });
    } catch (error) {
      next(error);
    }
  }
  
  async getByContractId(req, res, next) {
    try {
      const deposits = await depositsService.getByContractId(req.params.contractId);
      res.json({ deposits });
    } catch (error) {
      next(error);
    }
  }
  
  async adjust(req, res, next) {
    try {
      const deposit = await depositsService.adjust(
        req.params.contractId,
        req.body,
        req.user.id
      );
      res.status(201).json({ deposit });
    } catch (error) {
      next(error);
    }
  }
  
  async getSummary(req, res, next) {
    try {
      const summary = await depositsService.getDepositsSummary();
      res.json(summary);
    } catch (error) {
      next(error);
    }
  }
}

export default new DepositsController();
