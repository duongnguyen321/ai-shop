'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/prisma';
import { OrderStatus } from '@prisma/client';

export interface AdminOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export interface AdminOrder {
  id: string;
  userId: string;
  userEmail: string;
  userName: string | null;
  items: AdminOrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  paymentMethod: string | null;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  } | null;
  trackingNumber: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrdersFilterOptions {
  search?: string;
  status?: string;
  dateRange?: 'all' | 'today' | 'week' | 'month' | 'year';
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
  sortBy?: 'created_at' | 'total' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface OrdersResponse {
  orders: AdminOrder[];
  totalCount: number;
  totalPages: number;
  totalRevenue: number;
}

// Get all orders with filtering, searching, and pagination
export async function getOrders(
  options: OrdersFilterOptions = {}
): Promise<OrdersResponse> {
  try {
    const {
      search = '',
      status = 'all',
      dateRange = 'all',
      startDate,
      endDate,
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'desc',
    } = options;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { id: { contains: search, mode: 'insensitive' } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { user: { username: { contains: search, mode: 'insensitive' } } },
        { tracking_number: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (status !== 'all') {
      where.status = status as OrderStatus;
    }

    // Date filtering
    if (dateRange !== 'all' || startDate || endDate) {
      where.created_at = {};

      if (startDate) {
        where.created_at.gte = startDate;
      }

      if (endDate) {
        where.created_at.lte = endDate;
      }

      if (dateRange !== 'all') {
        const now = new Date();
        switch (dateRange) {
          case 'today':
            where.created_at.gte = new Date(
              now.getFullYear(),
              now.getMonth(),
              now.getDate()
            );
            break;
          case 'week': {
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            where.created_at.gte = weekAgo;
            break;
          }
          case 'month':
            where.created_at.gte = new Date(
              now.getFullYear(),
              now.getMonth(),
              1
            );
            break;
          case 'year':
            where.created_at.gte = new Date(now.getFullYear(), 0, 1);
            break;
        }
      }
    }

    // Build orderBy clause
    const orderBy: any = {};
    if (sortBy === 'created_at') {
      orderBy.created_at = sortOrder;
    } else if (sortBy === 'total') {
      orderBy.total = sortOrder;
    } else if (sortBy === 'status') {
      orderBy.status = sortOrder;
    }

    const orders = await prisma.orders.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        order_items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy,
    });

    const totalCount = await prisma.orders.count({ where });

    // Calculate total revenue for filtered orders
    const revenueResult = await prisma.orders.aggregate({
      where: {
        ...where,
        status: { notIn: [OrderStatus.cancelled, OrderStatus.refunded] },
      },
      _sum: {
        total: true,
      },
    });

    const totalRevenue = Number(revenueResult._sum.total) || 0;

    // Transform orders to match AdminOrder interface
    const adminOrders: AdminOrder[] = orders.map((order) => {
      const items: AdminOrderItem[] = order.order_items.map((item) => ({
        productId: item.product_id,
        productName: item.product.name,
        quantity: item.quantity,
        price: Number(item.price),
        subtotal: Number(item.subtotal),
      }));

      // Parse shipping address from JSON
      let shippingAddress = null;
      if (
        order.shipping_address &&
        typeof order.shipping_address === 'object'
      ) {
        const addr = order.shipping_address as any;
        shippingAddress = {
          street: addr.street || '',
          city: addr.city || '',
          state: addr.state || '',
          zipCode: addr.zipCode || addr.zip_code || '',
          country: addr.country || '',
        };
      }

      return {
        id: order.id,
        userId: order.user_id,
        userEmail: order.user.email,
        userName: order.user.username,
        items,
        subtotal: Number(order.subtotal),
        tax: Number(order.tax),
        shipping: Number(order.shipping),
        total: Number(order.total),
        status: order.status,
        paymentMethod: order.payment_method,
        shippingAddress,
        trackingNumber: order.tracking_number,
        createdAt: order.created_at,
        updatedAt: order.updated_at,
      };
    });

    return {
      orders: adminOrders,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      totalRevenue,
    };
  } catch (error) {
    console.error('Error fetching orders:', error);
    throw new Error('Failed to fetch orders');
  }
}

// Get order by ID with detailed information
export async function getOrderById(id: string): Promise<AdminOrder | null> {
  try {
    const order = await prisma.orders.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        order_items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                images: true,
              },
            },
          },
        },
      },
    });

    if (!order) return null;

    const items: AdminOrderItem[] = order.order_items.map((item) => ({
      productId: item.product_id,
      productName: item.product.name,
      quantity: item.quantity,
      price: Number(item.price),
      subtotal: Number(item.subtotal),
    }));

    // Parse shipping address from JSON
    let shippingAddress = null;
    if (order.shipping_address && typeof order.shipping_address === 'object') {
      const addr = order.shipping_address as any;
      shippingAddress = {
        street: addr.street || '',
        city: addr.city || '',
        state: addr.state || '',
        zipCode: addr.zipCode || addr.zip_code || '',
        country: addr.country || '',
      };
    }

    return {
      id: order.id,
      userId: order.user_id,
      userEmail: order.user.email,
      userName: order.user.username,
      items,
      subtotal: Number(order.subtotal),
      tax: Number(order.tax),
      shipping: Number(order.shipping),
      total: Number(order.total),
      status: order.status,
      paymentMethod: order.payment_method,
      shippingAddress,
      trackingNumber: order.tracking_number,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
    };
  } catch (error) {
    console.error('Error fetching order:', error);
    throw new Error('Failed to fetch order');
  }
}

// Update order status
export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  trackingNumber?: string
): Promise<void> {
  try {
    const updateData: any = { status };

    if (trackingNumber) {
      updateData.tracking_number = trackingNumber;
    }

    await prisma.orders.update({
      where: { id: orderId },
      data: updateData,
    });

    revalidatePath('/admin/orders');
  } catch (error) {
    console.error('Error updating order status:', error);
    throw new Error('Failed to update order status');
  }
}

// Add tracking number to order
export async function addTrackingNumber(
  orderId: string,
  trackingNumber: string
): Promise<void> {
  try {
    await prisma.orders.update({
      where: { id: orderId },
      data: {
        tracking_number: trackingNumber,
        status: OrderStatus.shipped,
      },
    });

    revalidatePath('/admin/orders');
  } catch (error) {
    console.error('Error adding tracking number:', error);
    throw new Error('Failed to add tracking number');
  }
}

// Cancel order
export async function cancelOrder(
  orderId: string
  // _reason?: string
): Promise<void> {
  try {
    await prisma.$transaction(async (tx) => {
      // Update order status
      await tx.orders.update({
        where: { id: orderId },
        data: { status: OrderStatus.cancelled },
      });

      // Restore product stock
      const orderItems = await tx.order_items.findMany({
        where: { order_id: orderId },
        select: {
          product_id: true,
          quantity: true,
        },
      });

      for (const item of orderItems) {
        await tx.products.update({
          where: { id: item.product_id },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }
    });

    revalidatePath('/admin/orders');
  } catch (error) {
    console.error('Error cancelling order:', error);
    throw new Error('Failed to cancel order');
  }
}

// Refund order
export async function refundOrder(
  orderId: string
  // _amount?: number
): Promise<void> {
  try {
    await prisma.$transaction(async (tx) => {
      // Update order status
      await tx.orders.update({
        where: { id: orderId },
        data: { status: OrderStatus.refunded },
      });

      // Restore product stock
      const orderItems = await tx.order_items.findMany({
        where: { order_id: orderId },
        select: {
          product_id: true,
          quantity: true,
        },
      });

      for (const item of orderItems) {
        await tx.products.update({
          where: { id: item.product_id },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }
    });

    revalidatePath('/admin/orders');
  } catch (error) {
    console.error('Error refunding order:', error);
    throw new Error('Failed to refund order');
  }
}

// Get order statistics for dashboard
export async function getOrderStats() {
  try {
    const [
      totalOrders,
      pendingOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
    ] = await Promise.all([
      prisma.orders.count(),
      prisma.orders.count({ where: { status: OrderStatus.pending } }),
      prisma.orders.count({ where: { status: OrderStatus.processing } }),
      prisma.orders.count({ where: { status: OrderStatus.shipped } }),
      prisma.orders.count({ where: { status: OrderStatus.delivered } }),
      prisma.orders.count({ where: { status: OrderStatus.cancelled } }),
    ]);

    // Revenue statistics
    const revenueStats = await prisma.orders.aggregate({
      where: {
        status: { notIn: [OrderStatus.cancelled, OrderStatus.refunded] },
      },
      _sum: {
        total: true,
      },
    });

    const totalRevenue = Number(revenueStats._sum.total) || 0;

    // Monthly revenue
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyRevenueStats = await prisma.orders.aggregate({
      where: {
        status: { notIn: [OrderStatus.cancelled, OrderStatus.refunded] },
        created_at: { gte: monthStart },
      },
      _sum: {
        total: true,
      },
    });

    const monthlyRevenue = Number(monthlyRevenueStats._sum.total) || 0;

    // Average order value
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Top customers
    const topCustomers = await prisma.users.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        orders: {
          where: {
            status: { notIn: [OrderStatus.cancelled, OrderStatus.refunded] },
          },
          select: {
            total: true,
          },
        },
      },
      take: 5,
    });

    const topCustomersWithStats = topCustomers
      .map((customer) => ({
        id: customer.id,
        name: customer.username || 'N/A',
        email: customer.email,
        orderCount: customer.orders.length,
        totalSpent: customer.orders.reduce(
          (sum, order) => sum + Number(order.total),
          0
        ),
      }))
      .filter((customer) => customer.orderCount > 0)
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5);

    return {
      totalOrders,
      pendingOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      totalRevenue,
      monthlyRevenue,
      avgOrderValue,
      topCustomers: topCustomersWithStats,
      ordersByStatus: [
        { status: 'pending', count: pendingOrders },
        { status: 'processing', count: processingOrders },
        { status: 'shipped', count: shippedOrders },
        { status: 'delivered', count: deliveredOrders },
        { status: 'cancelled', count: cancelledOrders },
      ],
    };
  } catch (error) {
    console.error('Error fetching order stats:', error);
    throw new Error('Failed to fetch order statistics');
  }
}

// Get recent orders
export async function getRecentOrders(limit: number = 10) {
  try {
    const orders = await prisma.orders.findMany({
      take: limit,
      orderBy: { created_at: 'desc' },
      include: {
        user: {
          select: {
            username: true,
            email: true,
          },
        },
        order_items: {
          select: {
            quantity: true,
          },
        },
      },
    });

    return orders.map((order) => ({
      id: order.id,
      userEmail: order.user.email,
      userName: order.user.username,
      total: Number(order.total),
      status: order.status,
      itemCount: order.order_items.reduce(
        (sum, item) => sum + item.quantity,
        0
      ),
      createdAt: order.created_at,
    }));
  } catch (error) {
    console.error('Error fetching recent orders:', error);
    throw new Error('Failed to fetch recent orders');
  }
}
