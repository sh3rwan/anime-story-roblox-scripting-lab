import prisma from '../../config/database.js';

class CustomersService {
  async getAll(filters = {}) {
    const { search } = filters;
    
    const where = {};
    
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { passportNumber: { contains: search, mode: 'insensitive' } },
        { licenseNumber: { contains: search, mode: 'insensitive' } },
        { phones: { has: search } },
      ];
    }
    
    return await prisma.customer.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }
  
  async getById(id) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        contracts: {
          include: {
            vehicle: {
              select: {
                id: true,
                plate: true,
                make: true,
                model: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        fines: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    
    if (!customer) {
      throw new Error('Customer not found');
    }
    
    return customer;
  }
  
  async searchByPhone(phone) {
    return await prisma.customer.findMany({
      where: {
        phones: {
          has: phone,
        },
      },
    });
  }
  
  async searchByPassport(passportNumber) {
    return await prisma.customer.findUnique({
      where: { passportNumber },
    });
  }
  
  async create(data) {
    return await prisma.customer.create({
      data,
    });
  }
  
  async update(id, data) {
    return await prisma.customer.update({
      where: { id },
      data,
    });
  }
  
  async delete(id) {
    // Check if customer has active contracts
    const activeContracts = await prisma.contract.count({
      where: {
        customerId: id,
        status: { in: ['ACTIVE', 'RESERVED'] },
      },
    });
    
    if (activeContracts > 0) {
      throw new Error('Cannot delete customer with active contracts');
    }
    
    await prisma.customer.delete({
      where: { id },
    });
    
    return { message: 'Customer deleted successfully' };
  }
  
  async getRentalHistory(id) {
    return await prisma.contract.findMany({
      where: { customerId: id },
      include: {
        vehicle: {
          select: {
            plate: true,
            make: true,
            model: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export default new CustomersService();
