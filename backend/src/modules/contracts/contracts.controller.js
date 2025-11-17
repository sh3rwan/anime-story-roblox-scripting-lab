import contractsService from './contracts.service.js';
import path from 'path';

class ContractsController {
  async getAll(req, res, next) {
    try {
      const contracts = await contractsService.getAll(req.query);
      res.json({ contracts });
    } catch (error) {
      next(error);
    }
  }
  
  async getById(req, res, next) {
    try {
      const contract = await contractsService.getById(req.params.id);
      res.json({ contract });
    } catch (error) {
      next(error);
    }
  }
  
  async create(req, res, next) {
    try {
      const contract = await contractsService.create(req.body, req.user.id);
      res.status(201).json({ contract });
    } catch (error) {
      next(error);
    }
  }
  
  async update(req, res, next) {
    try {
      const contract = await contractsService.update(req.params.id, req.body);
      res.json({ contract });
    } catch (error) {
      next(error);
    }
  }
  
  async complete(req, res, next) {
    try {
      const contract = await contractsService.complete(req.params.id, req.body, req.user.id);
      res.json({ contract });
    } catch (error) {
      next(error);
    }
  }
  
  async cancel(req, res, next) {
    try {
      const contract = await contractsService.cancel(req.params.id, req.user.id);
      res.json({ contract });
    } catch (error) {
      next(error);
    }
  }
  
  async generatePDF(req, res, next) {
    try {
      const result = await contractsService.generatePDF(req.params.id, req.user.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
  
  async downloadPDF(req, res, next) {
    try {
      const contract = await contractsService.getById(req.params.id);
      
      if (!contract.pdfPath) {
        return res.status(404).json({ error: 'PDF not generated yet' });
      }
      
      res.download(contract.pdfPath, path.basename(contract.pdfPath));
    } catch (error) {
      next(error);
    }
  }
  
  async getOverdue(req, res, next) {
    try {
      const contracts = await contractsService.getOverdue();
      res.json({ contracts });
    } catch (error) {
      next(error);
    }
  }
}

export default new ContractsController();
