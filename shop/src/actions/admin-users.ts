'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/prisma';
import { UserRoleTypes } from '@prisma/client';

export interface AdminUser {
  id: string;
  name: string | null;
  email: string;
  role: UserRoleTypes;
  image: string | null;
  createdAt: Date;
  lastLogin: Date | null;
  status: 'active' | 'suspended' | 'pending';
  orders: number;
  totalSpent: number;
}

export interface UsersFilterOptions {
  search?: string;
  role?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface UsersResponse {
  users: AdminUser[];
  totalCount: number;
  totalPages: number;
}

// Get all users with filtering, searching, and pagination
export async function getUsers(options: UsersFilterOptions = {}): Promise<UsersResponse> {
  try {
    const {
      search = '',
      role = 'all',
      status = 'all',
      page = 1,
      limit = 20
    } = options;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (role !== 'all') {
      where.role = role as UserRoleTypes;
    }

    // For status filtering, we'll need to determine status based on account state
    // Since our schema doesn't have a status field, we'll simulate it

    // Get users with order statistics
    const users = await prisma.users.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        created_at: true,
        updated_at: true,
        orders: {
          select: {
            id: true,
            total: true,
            status: true
          }
        },
        sessions: {
          orderBy: { expires: 'desc' },
          take: 1,
          select: { expires: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });

    const totalCount = await prisma.users.count({ where });

    // Transform users to match AdminUser interface
    const adminUsers: AdminUser[] = users.map(user => {
      const orderCount = user.orders.length;
      const totalSpent = user.orders
        .filter(order => order.status !== 'cancelled' && order.status !== 'refunded')
        .reduce((sum, order) => sum + Number(order.total), 0);
      
      // Determine status based on Session and account activity
      let userStatus: 'active' | 'suspended' | 'pending' = 'active';
      if (user.sessions.length === 0) {
        userStatus = 'pending';
      }
      // Additional logic for suspended users could be added here

      // Get last login from most recent session
      const lastLogin = user.sessions.length > 0 ? user.sessions[0].expires : null;

      return {
        id: user.id,
        name: user.username,
        email: user.email,
        role: user.role,
        image: null, // Not in our schema
        createdAt: user.created_at || new Date(),
        lastLogin,
        status: userStatus,
        orders: orderCount,
        totalSpent
      };
    });

    // Apply status filter if needed
    const filteredUsers = status === 'all' 
      ? adminUsers 
      : adminUsers.filter(user => user.status === status);

    return {
      users: filteredUsers,
      totalCount,
      totalPages: Math.ceil(totalCount / limit)
    };

  } catch (error) {
    console.error('Error fetching users:', error);
    throw new Error('Failed to fetch users');
  }
}

// Get user by ID with detailed information
export async function getUserById(id: string): Promise<AdminUser | null> {
  try {
    const user = await prisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        created_at: true,
        updated_at: true,
        orders: {
          select: {
            id: true,
            total: true,
            status: true,
            created_at: true
          },
          orderBy: { created_at: 'desc' }
        },
        sessions: {
          orderBy: { expires: 'desc' },
          take: 1,
          select: { expires: true }
        }
      }
    });

    if (!user) return null;

    const orderCount = user.orders.length;
    const totalSpent = user.orders
      .filter(order => order.status !== 'cancelled' && order.status !== 'refunded')
      .reduce((sum, order) => sum + Number(order.total), 0);
    
    let userStatus: 'active' | 'suspended' | 'pending' = 'active';
    if (user.sessions.length === 0) {
      userStatus = 'pending';
    }

    const lastLogin = user.sessions.length > 0 ? user.sessions[0].expires : null;

    return {
      id: user.id,
      name: user.username,
      email: user.email,
      role: user.role,
      image: null,
      createdAt: user.created_at || new Date(),
      lastLogin,
      status: userStatus,
      orders: orderCount,
      totalSpent
    };

  } catch (error) {
    console.error('Error fetching user:', error);
    throw new Error('Failed to fetch user');
  }
}

// Update user role (admin function)
export async function updateUserRole(userId: string, newRole: UserRoleTypes): Promise<void> {
  try {
    await prisma.users.update({
      where: { id: userId },
      data: { role: newRole }
    });

    revalidatePath('/admin/users');
  } catch (error) {
    console.error('Error updating user role:', error);
    throw new Error('Failed to update user role');
  }
}

// Suspend/activate user (simulate by updating a field or managing sessions)
export async function updateUserStatus(userId: string, status: 'active' | 'suspended'): Promise<void> {
  try {
    // Since we don't have a status field in the schema, we could:
    // 1. Add a status field to the schema, or
    // 2. Manage suspension through sessions or a separate table
    // For now, we'll just update the updated_at field to track the action
    
    await prisma.users.update({
      where: { id: userId },
      data: { 
        updated_at: new Date()
        // In a real implementation, you'd add a status field
      }
    });

    // If suspending, you could also delete all active sessions
    if (status === 'suspended') {
      await prisma.session.deleteMany({
        where: { userId }
      });
    }

    revalidatePath('/admin/users');
  } catch (error) {
    console.error('Error updating user status:', error);
    throw new Error('Failed to update user status');
  }
}

// Get user statistics for dashboard
export async function getUserStats() {
  try {
    const [totalUsers, activeUsers, newUsersThisMonth] = await Promise.all([
      prisma.users.count(),
      prisma.users.count({
        where: {
          sessions: {
            some: {
              expires: {
                gt: new Date()
              }
            }
          }
        }
      }),
      prisma.users.count({
        where: {
          created_at: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      })
    ]);

    const usersByRole = await prisma.users.groupBy({
      by: ['role'],
      _count: {
        id: true
      }
    });

    return {
      totalUsers,
      activeUsers,
      newUsersThisMonth,
      usersByRole: usersByRole.map(item => ({
        role: item.role,
        count: item._count.id
      }))
    };
  } catch (error) {
    console.error('Error fetching user stats:', error);
    throw new Error('Failed to fetch user statistics');
  }
}

// Delete user (careful operation)
export async function deleteUser(userId: string): Promise<void> {
  try {
    // This will cascade delete related records due to foreign key constraints
    await prisma.users.delete({
      where: { id: userId }
    });

    revalidatePath('/admin/users');
  } catch (error) {
    console.error('Error deleting user:', error);
    throw new Error('Failed to delete user');
  }
}