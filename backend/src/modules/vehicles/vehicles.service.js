import prisma from '../../config/database.js';

class VehiclesService {
  async getAll(filters = {}) {
    const { status, make, model, search } = filters;
    
    const where = {};
    
    if (status) {
      where.status = status;
    }
    
    if (make) {
      where.make = { contains: make, mode: 'insensitive' };
    }
    
    if (model) {
      where.model = { contains: model, mode: 'insensitive' };
    }
    
    if (search) {
      where.OR = [
        { plate: { contains: search, mode: 'insensitive' } },
        { make: { contains: search, mode: 'insensitive' } },
        { model: { contains: search, mode: 'insensitive' } },
        { vin: { contains: search, mode: 'insensitive' } },
      ];
    }
    
    return await prisma.vehicle.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }
  
  async getById(id) {
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        contracts: {
          where: {
            status: { in: ['ACTIVE', 'RESERVED'] },
          },
          include: {
            customer: {
              select: {
                id: true,
                fullName: true,
                phones: true,
              },
            },
          },
          orderBy: { startDatetime: 'desc' },
        },
      },
    });
    
    if (!vehicle) {
      throw new Error('Vehicle not found');
    }
    
    return vehicle;
  }
  
  async create(data) {
    return await prisma.vehicle.create({
      data,
    });
  }
  
  async update(id, data) {
    return await prisma.vehicle.update({
      where: { id },
      data,
    });
  }
  
  async delete(id) {
    // Check if vehicle has active contracts
    const activeContracts = await prisma.contract.count({
      where: {
        vehicleId: id,
        status: { in: ['ACTIVE', 'RESERVED'] },
      },
    });
    
    if (activeContracts > 0) {
      throw new Error('Cannot delete vehicle with active contracts');
    }
    
    await prisma.vehicle.delete({
      where: { id },
    });
    
    return { message: 'Vehicle deleted successfully' };
  }
  
  async checkAvailability(vehicleId, startDate, endDate, excludeContractId = null) {
    const where = {
      vehicleId,
      status: { in: ['ACTIVE', 'RESERVED'] },
      OR: [
        {
          AND: [
            { startDatetime: { lte: startDate } },
            { endDatetime: { gte: startDate } },
          ],
        },
        {
          AND: [
            { startDatetime: { lte: endDate } },
            { endDatetime: { gte: endDate } },
          ],
        },
        {
          AND: [
            { startDatetime: { gte: startDate } },
            { endDatetime: { lte: endDate } },
          ],
        },
      ],
    };
    
    if (excludeContractId) {
      where.id = { not: excludeContractId };
    }
    
    const conflictingContracts = await prisma.contract.findMany({
      where,
    });
    
    return conflictingContracts.length === 0;
  }
  
  async getAvailableVehicles(startDate, endDate) {
    const allVehicles = await prisma.vehicle.findMany({
      where: {
        status: { in: ['AVAILABLE', 'RESERVED'] },
      },
    });
    
    const availableVehicles = [];
    
    for (const vehicle of allVehicles) {
      const isAvailable = await this.checkAvailability(
        vehicle.id,
        new Date(startDate),
        new Date(endDate)
      );
      
      if (isAvailable) {
        availableVehicles.push(vehicle);
      }
    }
    
    return availableVehicles;
  }
  
  async updateStatus(id, status) {
    return await prisma.vehicle.update({
      where: { id },
      data: { status },
    });
  }
}

export default new VehiclesService();
