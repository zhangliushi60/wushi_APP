/**
 * 订单数据模型
 *
 * 封装 Order 表的 Prisma 操作，包括订单创建、查询、状态更新。
 * 对应 Prisma Schema: model Order
 */

import prisma from './prisma.js';
import type { Prisma, OrderStatus, PayMethod, PlanType } from '@prisma/client';

// ============================================
// 类型定义
// ============================================

export interface CreateOrderInput {
  userId: string;
  orderNo: string;
  plan: PlanType;
  amount: number;
  payMethod: PayMethod;
}

export interface OrderListItem {
  id: string;
  orderNo: string;
  plan: PlanType;
  amount: number;
  payMethod: PayMethod | null;
  status: OrderStatus;
  paidAt: Date | null;
  createdAt: Date;
}

// ============================================
// OrderModel
// ============================================

export class OrderModel {
  /** 创建新订单 */
  static async create(input: CreateOrderInput) {
    return prisma.order.create({
      data: {
        userId: input.userId,
        orderNo: input.orderNo,
        plan: input.plan,
        amount: input.amount,
        payMethod: input.payMethod,
        status: 'PENDING',
      },
    });
  }

  /** 通过订单号查找 */
  static async findByOrderNo(orderNo: string) {
    return prisma.order.findUnique({
      where: { orderNo },
      include: {
        user: {
          select: { id: true, phone: true, nickname: true },
        },
      },
    });
  }

  /** 查询用户的订单列表（分页） */
  static async findByUser(
    userId: string,
    options: {
      status?: OrderStatus;
      page?: number;
      limit?: number;
    } = {},
  ) {
    const { status, page = 1, limit = 20 } = options;

    const where: Prisma.OrderWhereInput = { userId };
    if (status) where.status = status;

    const [list, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.order.count({ where }),
    ]);

    return { list, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  /** 查找用户未支付的待处理订单 */
  static async findPendingByUser(userId: string, plan?: PlanType) {
    const where: Prisma.OrderWhereInput = {
      userId,
      status: 'PENDING',
    };
    if (plan) where.plan = plan;

    return prisma.order.findFirst({ where });
  }

  /** 更新订单状态 */
  static async updateStatus(
    id: string,
    status: OrderStatus,
    options: {
      payTransactionId?: string;
      paidAt?: Date;
    } = {},
  ) {
    return prisma.order.update({
      where: { id },
      data: {
        status,
        ...(options.payTransactionId ? { payTransactionId: options.payTransactionId } : {}),
        ...(options.paidAt ? { paidAt: options.paidAt } : {}),
      },
    });
  }

  /** 支付成功处理：更新订单状态 + 写入支付流水 */
  static async markAsPaid(orderNo: string, payTransactionId: string) {
    const order = await prisma.order.findUnique({ where: { orderNo } });
    if (!order) throw new Error('订单不存在');
    if (order.status === 'PAID') return order; // 幂等

    return prisma.order.update({
      where: { id: order.id },
      data: {
        status: 'PAID',
        payTransactionId,
        paidAt: new Date(),
      },
    });
  }

  /** 获取用户订单统计 */
  static async getStats(userId: string) {
    const [total, paid, pending] = await Promise.all([
      prisma.order.count({ where: { userId } }),
      prisma.order.count({ where: { userId, status: 'PAID' } }),
      prisma.order.count({ where: { userId, status: 'PENDING' } }),
    ]);

    const paidAgg = await prisma.order.aggregate({
      where: { userId, status: 'PAID' },
      _sum: { amount: true },
    });

    return {
      totalOrders: total,
      paidOrders: paid,
      pendingOrders: pending,
      totalSpent: paidAgg._sum.amount ?? 0,
    };
  }

  /** 通过 ID 查找订单 */
  static async findById(id: string) {
    return prisma.order.findUnique({ where: { id } });
  }
}

export default OrderModel;
