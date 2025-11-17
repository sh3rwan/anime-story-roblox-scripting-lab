import prisma from '../../config/database.js';
import vehiclesService from '../vehicles/vehicles.service.js';
import pdfGenerator from '../../utils/pdfGenerator.js';

class ContractsService {
  async getAll(filters = {}) {
    const { status, from, to, customerId, vehicleId } = filters;
    
    const where = {};
    
    if (status) {
      where.status = status;
    }
    
    if (customerId) {
      where.customerId = customerId;
    }
    
    if (vehicleId) {
      where.vehicleId = vehicleId;
    }
    
    if (from || to) {
      where.startDatetime = {};
      if (from) {
        where.startDatetime.gte = new Date(from);
      }
      if (to) {
        where.startDatetime.lte = new Date(to);
      }
    }
    
    return await prisma.contract.findMany({
      where,
      include: {
        customer: {
          select: {
            id: true,
            fullName: true,
            phones: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            plate: true,
            make: true,
            model: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  
  async getById(id) {
    const contract = await prisma.contract.findUnique({
      where: { id },
      include: {
        customer: true,
        vehicle: true,
        createdBy: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        printedBy: {
          select: {
            id: true,
            fullName: true,
          },
        },
        depositTransactions: {
          include: {
            user: {
              select: {
                fullName: true,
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
    
    if (!contract) {
      throw new Error('Contract not found');
    }
    
    return contract;
  }
  
  async create(data, userId) {
    const { customerId, vehicleId, startDatetime, endDatetime, pricePerDay, depositAmount, notes } = data;
    
    // Check vehicle availability
    const isAvailable = await vehiclesService.checkAvailability(
      vehicleId,
      new Date(startDatetime),
      new Date(endDatetime)
    );
    
    if (!isAvailable) {
      throw new Error('Vehicle is not available for the selected dates');
    }
    
    // Calculate total price
    const start = new Date(startDatetime);
    const end = new Date(endDatetime);
    const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const totalPrice = totalDays * parseFloat(pricePerDay);
    
    // Generate contract number
    const lastContract = await prisma.contract.findFirst({
      orderBy: { createdAt: 'desc' },
    });
    
    const contractNumber = lastContract
      ? `CNT-${String(parseInt(lastContract.contractNumber.split('-')[1]) + 1).padStart(6, '0')}`
      : 'CNT-000001';
    
    // Create contract in transaction
    const contract = await prisma.$transaction(async (tx) => {
      const newContract = await tx.contract.create({
        data: {
          contractNumber,
          customerId,
          vehicleId,
          startDatetime: new Date(startDatetime),
          endDatetime: new Date(endDatetime),
          pricePerDay: parseFloat(pricePerDay),
          totalPrice,
          depositAmount: parseFloat(depositAmount),
          status: 'ACTIVE',
          createdById: userId,
          notes,
        },
        include: {
          customer: true,
          vehicle: true,
        },
      });
      
      // Update vehicle status
      await tx.vehicle.update({
        where: { id: vehicleId },
        data: { status: 'RENTED' },
      });
      
      // Create deposit hold transaction
      await tx.depositTransaction.create({
        data: {
          contractId: newContract.id,
          amount: parseFloat(depositAmount),
          type: 'HOLD',
          processedBy: userId,
          notes: 'Initial deposit hold',
        },
      });
      
      // Create rental transaction
      await tx.transaction.create({
        data: {
          type: 'RENTAL',
          amount: totalPrice,
          contractId: newContract.id,
          processedBy: userId,
          notes: `Rental payment for contract ${contractNumber}`,
        },
      });
      
      return newContract;
    });
    
    return contract;
  }
  
  async update(id, data) {
    return await prisma.contract.update({
      where: { id },
      data,
    });
  }
  
  async complete(id, data, userId) {
    const { damagesOnReturn, mileageOnReturn, depositRefundAmount, depositDeductionAmount, deductionNotes } = data;
    
    const contract = await this.getById(id);
    
    if (contract.status !== 'ACTIVE') {
      throw new Error('Only active contracts can be completed');
    }
    
    return await prisma.$transaction(async (tx) => {
      // Update contract
      const updatedContract = await tx.contract.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          returnedAt: new Date(),
          damagesOnReturn,
          mileageOnReturn: mileageOnReturn ? parseInt(mileageOnReturn) : null,
        },
      });
      
      // Update vehicle status and mileage
      await tx.vehicle.update({
        where: { id: contract.vehicleId },
        data: {
          status: 'AVAILABLE',
          ...(mileageOnReturn && { mileage: parseInt(mileageOnReturn) }),
        },
      });
      
      // Handle deposit refund
      if (depositRefundAmount && parseFloat(depositRefundAmount) > 0) {
        await tx.depositTransaction.create({
          data: {
            contractId: id,
            amount: parseFloat(depositRefundAmount),
            type: parseFloat(depositRefundAmount) === parseFloat(contract.depositAmount) 
              ? 'FULL_REFUND' 
              : 'PARTIAL_REFUND',
            processedBy: userId,
            notes: 'Deposit refund on contract completion',
          },
        });
        
        await tx.transaction.create({
          data: {
            type: 'DEPOSIT_OUT',
            amount: parseFloat(depositRefundAmount),
            contractId: id,
            processedBy: userId,
            notes: 'Deposit refund',
          },
        });
      }
      
      // Handle deposit deduction
      if (depositDeductionAmount && parseFloat(depositDeductionAmount) > 0) {
        await tx.depositTransaction.create({
          data: {
            contractId: id,
            amount: parseFloat(depositDeductionAmount),
            type: 'DEDUCTION',
            processedBy: userId,
            notes: deductionNotes || 'Deposit deduction',
          },
        });
      }
      
      return updatedContract;
    });
  }
  
  async cancel(id, userId) {
    const contract = await this.getById(id);
    
    if (contract.status === 'COMPLETED') {
      throw new Error('Cannot cancel completed contract');
    }
    
    return await prisma.$transaction(async (tx) => {
      const updatedContract = await tx.contract.update({
        where: { id },
        data: { status: 'CANCELLED' },
      });
      
      // Update vehicle status if it was rented
      if (contract.status === 'ACTIVE') {
        await tx.vehicle.update({
          where: { id: contract.vehicleId },
          data: { status: 'AVAILABLE' },
        });
      }
      
      return updatedContract;
    });
  }
  
  async generatePDF(id, userId) {
    const contract = await this.getById(id);
    
    const pdfPath = await pdfGenerator.generateContractPDF(
      contract,
      contract.customer,
      contract.vehicle
    );
    
    await prisma.contract.update({
      where: { id },
      data: {
        pdfPath,
        printedById: userId,
        printedAt: new Date(),
      },
    });
    
    return { pdfPath };
  }
  
  async getOverdue() {
    const now = new Date();
    
    return await prisma.contract.findMany({
      where: {
        status: 'ACTIVE',
        endDatetime: {
          lt: now,
        },
      },
      include: {
        customer: {
          select: {
            id: true,
            fullName: true,
            phones: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            plate: true,
            make: true,
            model: true,
          },
        },
      },
      orderBy: { endDatetime: 'asc' },
    });
  }
}

export default new ContractsService();
