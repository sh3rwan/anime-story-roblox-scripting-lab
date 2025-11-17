import prisma from '../../config/database.js';

class DepositsService {
  async getAll(filters = {}) {
    const { contractId } = filters;
    
    const where = {};
    
    if (contractId) {
      where.contractId = contractId;
    }
    
    return await prisma.depositTransaction.findMany({
      where,
      include: {
        contract: {
          select: {
            contractNumber: true,
            customer: {
              select: {
                fullName: true,
              },
            },
          },
        },
        user: {
          select: {
            fullName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  
  async getByContractId(contractId) {
    return await prisma.depositTransaction.findMany({
      where: { contractId },
      include: {
        user: {
          select: {
            fullName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
  
  async adjust(contractId, data, userId) {
    const { amount, type, notes } = data;
    
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
    });
    
    if (!contract) {
      throw new Error('Contract not found');
    }
    
    return await prisma.$transaction(async (tx) => {
      const depositTransaction = await tx.depositTransaction.create({
        data: {
          contractId,
          amount: parseFloat(amount),
          type,
          notes,
          processedBy: userId,
        },
      });
      
      // Create corresponding financial transaction
      if (type === 'FULL_REFUND' || type === 'PARTIAL_REFUND') {
        await tx.transaction.create({
          data: {
            type: 'DEPOSIT_OUT',
            amount: parseFloat(amount),
            contractId,
            processedBy: userId,
            notes: notes || 'Deposit refund',
          },
        });
      }
      
      return depositTransaction;
    });
  }
  
  async getDepositsSummary() {
    const deposits = await prisma.depositTransaction.findMany({
      include: {
        contract: {
          select: {
            status: true,
          },
        },
      },
    });
    
    let totalHeld = 0;
    let totalRefunded = 0;
    let totalDeducted = 0;
    
    const depositsByContract = {};
    
    deposits.forEach(deposit => {
      if (!depositsByContract[deposit.contractId]) {
        depositsByContract[deposit.contractId] = {
          held: 0,
          refunded: 0,
          deducted: 0,
          status: deposit.contract.status,
        };
      }
      
      const amount = parseFloat(deposit.amount);
      
      if (deposit.type === 'HOLD') {
        depositsByContract[deposit.contractId].held += amount;
      } else if (deposit.type === 'FULL_REFUND' || deposit.type === 'PARTIAL_REFUND') {
        depositsByContract[deposit.contractId].refunded += amount;
      } else if (deposit.type === 'DEDUCTION') {
        depositsByContract[deposit.contractId].deducted += amount;
      }
    });
    
    Object.values(depositsByContract).forEach(contract => {
      const netHeld = contract.held - contract.refunded - contract.deducted;
      if (netHeld > 0 && contract.status === 'ACTIVE') {
        totalHeld += netHeld;
      }
      totalRefunded += contract.refunded;
      totalDeducted += contract.deducted;
    });
    
    return {
      totalHeld,
      totalRefunded,
      totalDeducted,
    };
  }
}

export default new DepositsService();
