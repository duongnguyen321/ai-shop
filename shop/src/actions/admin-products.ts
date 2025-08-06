'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/prisma';
import { ProductStatus, Prisma } from '@prisma/client';

export interface AdminProduct {
  id: string;
  name: string;
  price: number;
  currency: string;
  description: string;
  category: string;
  categoryId: string | null;
  stock: number;
  status: ProductStatus;
  images: string[];
  createdAt: Date;
  updatedAt: Date;
  sales: number;
}

export interface ProductsFilterOptions {
  search?: string;
  category?: string;
  status?: string;
  page?: number;
  limit?: number;
  sortBy?: 'name' | 'price' | 'stock' | 'sales' | 'created_at';
  sortOrder?: 'asc' | 'desc';
}

export interface ProductsResponse {
  products: AdminProduct[];
  totalCount: number;
  totalPages: number;
}

export interface CreateProductData {
  name: string;
  description?: string;
  price: number;
  currency?: string;
  categoryId?: string;
  stock?: number;
  status?: ProductStatus;
  images?: string[];
}

export interface UpdateProductData extends Partial<CreateProductData> {
  id: string;
}

// Get all products with filtering, searching, and pagination
export async function getProducts(options: ProductsFilterOptions = {}): Promise<ProductsResponse> {
  try {
    const {
      search = '',
      category = 'all',
      status = 'all',
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = options;

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (category !== 'all') {
      where.category_id = category;
    }

    if (status !== 'all') {
      where.status = status as ProductStatus;
    }

    // Build orderBy clause
    const orderBy: any = {};
    if (sortBy === 'created_at') {
      orderBy.created_at = sortOrder;
    } else if (sortBy === 'price') {
      orderBy.price = sortOrder;
    } else if (sortBy === 'stock') {
      orderBy.stock = sortOrder;
    } else if (sortBy === 'sales') {
      orderBy.sales = sortOrder;
    } else {
      orderBy[sortBy] = sortOrder;
    }

    const products = await prisma.products.findMany({
      where,
      skip,
      take: limit,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        },
        order_items: {
          select: {
            quantity: true
          }
        }
      },
      orderBy
    });

    const totalCount = await prisma.products.count({ where });

    // Transform products to match AdminProduct interface
    const adminProducts: AdminProduct[] = products.map(product => {
      const totalSales = product.order_items.reduce((sum, item) => sum + item.quantity, 0);
      
      return {
        id: product.id,
        name: product.name,
        price: Number(product.price),
        currency: product.currency,
        description: product.description || '',
        category: product.category?.name || 'Uncategorized',
        categoryId: product.category_id,
        stock: product.stock,
        status: product.status,
        images: product.images,
        createdAt: product.created_at,
        updatedAt: product.updated_at,
        sales: totalSales
      };
    });

    return {
      products: adminProducts,
      totalCount,
      totalPages: Math.ceil(totalCount / limit)
    };

  } catch (error) {
    console.error('Error fetching products:', error);
    throw new Error('Failed to fetch products');
  }
}

// Get product by ID with detailed information
export async function getProductById(id: string): Promise<AdminProduct | null> {
  try {
    const product = await prisma.products.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        },
        order_items: {
          select: {
            quantity: true,
            order: {
              select: {
                status: true
              }
            }
          }
        },
        reviews: {
          select: {
            rating: true
          }
        }
      }
    });

    if (!product) return null;

    const totalSales = product.order_items
      .filter(item => item.order.status !== 'cancelled' && item.order.status !== 'refunded')
      .reduce((sum, item) => sum + item.quantity, 0);

    return {
      id: product.id,
      name: product.name,
      price: Number(product.price),
      currency: product.currency,
      description: product.description || '',
      category: product.category?.name || 'Uncategorized',
      categoryId: product.category_id,
      stock: product.stock,
      status: product.status,
      images: product.images,
      createdAt: product.created_at,
      updatedAt: product.updated_at,
      sales: totalSales
    };

  } catch (error) {
    console.error('Error fetching product:', error);
    throw new Error('Failed to fetch product');
  }
}

// Create new product
export async function createProduct(data: CreateProductData): Promise<AdminProduct> {
  try {
    const product = await prisma.products.create({
      data: {
        name: data.name,
        description: data.description,
        price: new Prisma.Decimal(data.price),
        currency: data.currency || 'USD',
        category_id: data.categoryId,
        stock: data.stock || 0,
        status: data.status || ProductStatus.active,
        images: data.images || [],
        sales: 0
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        }
      }
    });

    revalidatePath('/admin/products');

    return {
      id: product.id,
      name: product.name,
      price: Number(product.price),
      currency: product.currency,
      description: product.description || '',
      category: product.category?.name || 'Uncategorized',
      categoryId: product.category_id,
      stock: product.stock,
      status: product.status,
      images: product.images,
      createdAt: product.created_at,
      updatedAt: product.updated_at,
      sales: 0
    };

  } catch (error) {
    console.error('Error creating product:', error);
    throw new Error('Failed to create product');
  }
}

// Update product
export async function updateProduct(data: UpdateProductData): Promise<AdminProduct> {
  try {
    const updateData: any = {};
    
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.price !== undefined) updateData.price = new Prisma.Decimal(data.price);
    if (data.currency !== undefined) updateData.currency = data.currency;
    if (data.categoryId !== undefined) updateData.category_id = data.categoryId;
    if (data.stock !== undefined) updateData.stock = data.stock;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.images !== undefined) updateData.images = data.images;

    const product = await prisma.products.update({
      where: { id: data.id },
      data: updateData,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true
          }
        },
        order_items: {
          select: {
            quantity: true
          }
        }
      }
    });

    revalidatePath('/admin/products');

    const totalSales = product.order_items.reduce((sum, item) => sum + item.quantity, 0);

    return {
      id: product.id,
      name: product.name,
      price: Number(product.price),
      currency: product.currency,
      description: product.description || '',
      category: product.category?.name || 'Uncategorized',
      categoryId: product.category_id,
      stock: product.stock,
      status: product.status,
      images: product.images,
      createdAt: product.created_at,
      updatedAt: product.updated_at,
      sales: totalSales
    };

  } catch (error) {
    console.error('Error updating product:', error);
    throw new Error('Failed to update product');
  }
}

// Update product status
export async function updateProductStatus(productId: string, status: ProductStatus): Promise<void> {
  try {
    await prisma.products.update({
      where: { id: productId },
      data: { status }
    });

    revalidatePath('/admin/products');
  } catch (error) {
    console.error('Error updating product status:', error);
    throw new Error('Failed to update product status');
  }
}

// Update product stock
export async function updateProductStock(productId: string, stock: number): Promise<void> {
  try {
    await prisma.products.update({
      where: { id: productId },
      data: { 
        stock,
        status: stock === 0 ? ProductStatus.out_of_stock : ProductStatus.active
      }
    });

    revalidatePath('/admin/products');
  } catch (error) {
    console.error('Error updating product stock:', error);
    throw new Error('Failed to update product stock');
  }
}

// Delete product
export async function deleteProduct(productId: string): Promise<void> {
  try {
    // Check if product has orders
    const orderItemsCount = await prisma.order_items.count({
      where: { product_id: productId }
    });

    if (orderItemsCount > 0) {
      // Instead of deleting, mark as discontinued
      await prisma.products.update({
        where: { id: productId },
        data: { status: ProductStatus.discontinued }
      });
    } else {
      // Safe to delete
      await prisma.products.delete({
        where: { id: productId }
      });
    }

    revalidatePath('/admin/products');
  } catch (error) {
    console.error('Error deleting product:', error);
    throw new Error('Failed to delete product');
  }
}

// Get product categories for dropdown
export async function getProductCategories() {
  try {
    const categories = await prisma.categories.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        _count: {
          select: {
            products: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    return categories.map(category => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      productCount: category._count.products
    }));
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new Error('Failed to fetch categories');
  }
}

// Get product statistics for dashboard
export async function getProductStats() {
  try {
    const [totalProducts, activeProducts, lowStockProducts, outOfStockProducts] = await Promise.all([
      prisma.products.count(),
      prisma.products.count({
        where: { status: ProductStatus.active }
      }),
      prisma.products.count({
        where: {
          stock: { lte: 10, gt: 0 },
          status: { not: ProductStatus.discontinued }
        }
      }),
      prisma.products.count({
        where: { status: ProductStatus.out_of_stock }
      })
    ]);

    const productsByCategory = await prisma.categories.findMany({
      select: {
        name: true,
        _count: {
          select: {
            products: {
              where: {
                status: { not: ProductStatus.discontinued }
              }
            }
          }
        }
      }
    });

    const topSellingProducts = await prisma.products.findMany({
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            order_items: true
          }
        }
      },
      orderBy: {
        order_items: {
          _count: 'desc'
        }
      },
      take: 5
    });

    return {
      totalProducts,
      activeProducts,
      lowStockProducts,
      outOfStockProducts,
      productsByCategory: productsByCategory.map(cat => ({
        category: cat.name,
        count: cat._count.products
      })),
      topSellingProducts: topSellingProducts.map(product => ({
        id: product.id,
        name: product.name,
        sales: product._count.order_items
      }))
    };
  } catch (error) {
    console.error('Error fetching product stats:', error);
    throw new Error('Failed to fetch product statistics');
  }
}