'use server';

import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { AgentExecutor, createToolCallingAgent } from 'langchain/agents';
// Remove unused streamText import
import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { auth } from '../../../auth';
import prisma from '@/prisma';
import { Prisma, ProductStatus, OrderStatus } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

// Global type extension for Prisma client caching
declare global {
  // eslint-disable-next-line no-var
  var prismaClient: typeof prisma | undefined;
}

// Type definitions for better type safety (commented out unused types)
/* 
type ProductWithCategory = Prisma.productsGetPayload<{
  include: {
    category: true;
    reviews: {
      select: {
        rating: true;
      };
    };
  };
}>;

type CartWithItems = Prisma.cartsGetPayload<{
  include: {
    cart_items: {
      include: {
        product: {
          include: {
            category: true;
          };
        };
      };
    };
  };
}>;

type OrderWithItems = Prisma.ordersGetPayload<{
  include: {
    order_items: {
      include: {
        product: true;
      };
    };
    user: {
      select: {
        email: true;
        username: true;
      };
    };
  };
}>;

type UserWithAddresses = Prisma.usersGetPayload<{
  include: {
    addresses: true;
    orders: {
      include: {
        order_items: {
          include: {
            product: true;
          };
        };
      };
      orderBy: {
        created_at: 'desc';
      };
    };
  };
}>;
*/

// Helper functions for database operations
async function getOrCreateCart(userId: string): Promise<string> {
  if (!userId || typeof userId !== 'string') {
    throw new Error('Valid user ID is required');
  }

  const cart = await prisma.carts.upsert({
    where: { user_id: userId },
    update: {},
    create: { user_id: userId },
    select: { id: true },
  });
  return cart.id;
}

// Validation helper functions
function validateUserId(userId?: string): string {
  if (!userId || typeof userId !== 'string') {
    throw new Error('User ID is required for this operation');
  }
  return userId;
}

function validateProductId(productId?: string): string {
  if (!productId || typeof productId !== 'string') {
    throw new Error('Product ID is required');
  }
  return productId;
}

function validateQuantity(quantity?: number): number {
  if (!quantity || typeof quantity !== 'number' || quantity <= 0) {
    throw new Error('Quantity must be a positive number');
  }
  return quantity;
}

async function calculateOrderTotals(subtotal: Decimal) {
  const subtotalNum = Number(subtotal);
  const tax = new Decimal(subtotalNum * 0.08);
  const shipping = subtotalNum > 50 ? new Decimal(0) : new Decimal(9.99);
  const total = subtotal.add(tax).add(shipping);

  return { tax, shipping, total };
}

// Performance helper function for product selection optimization (commented out - unused)
/*
function getOptimizedProductSelect() {
  return {
    id: true,
    name: true,
    description: true,
    price: true,
    currency: true,
    stock: true,
    images: true,
    status: true,
    sales: true,
    created_at: true,
    category: {
      select: {
        name: true,
        slug: true,
        description: true
      }
    }
  };
}
*/

// Product Search Tool
const productSearchTool = tool(
  async (input) => {
    try {
      const { query, minPrice, maxPrice, category } = input as {
        query: string;
        minPrice?: number;
        maxPrice?: number;
        category?: string;
      };

      const where: Prisma.productsWhereInput = {
        status: ProductStatus.active,
        AND: [
          {
            OR: [
              {
                name: {
                  contains: query,
                  mode: 'insensitive',
                },
              },
              {
                description: {
                  contains: query,
                  mode: 'insensitive',
                },
              },
            ],
          },
        ],
      };

      // Add price filters
      if (minPrice !== undefined || maxPrice !== undefined) {
        where.price = {};
        if (minPrice !== undefined) {
          where.price.gte = new Decimal(minPrice);
        }
        if (maxPrice !== undefined) {
          where.price.lte = new Decimal(maxPrice);
        }
      }

      // Add category filter
      if (category) {
        where.category = {
          slug: {
            equals: category,
            mode: 'insensitive',
          },
        };
      }

      const products = await prisma.products.findMany({
        where,
        include: {
          category: {
            select: {
              name: true,
              slug: true,
            },
          },
          reviews: {
            select: {
              rating: true,
            },
          },
        },
        orderBy: [{ sales: 'desc' }, { created_at: 'desc' }],
        take: 20,
      });

      // Calculate average rating for each product
      const productsWithRating = products.map((product) => {
        const avgRating =
          product.reviews.length > 0
            ? product.reviews.reduce((sum, review) => sum + review.rating, 0) /
              product.reviews.length
            : 0;

        return {
          id: product.id,
          name: product.name,
          description: product.description,
          price: Number(product.price),
          currency: product.currency,
          category: product.category?.name || 'Uncategorized',
          categorySlug: product.category?.slug,
          stock: product.stock,
          images: product.images,
          rating: Math.round(avgRating * 10) / 10,
          reviewCount: product.reviews.length,
          status: product.status,
        };
      });

      return {
        products: productsWithRating,
        total: productsWithRating.length,
        message: `Found ${productsWithRating.length} products matching your search.`,
      };
    } catch (error) {
      console.error('Product search error:', error);
      return {
        products: [],
        total: 0,
        error: 'Failed to search products. Please try again.',
      };
    }
  },
  {
    name: 'search_products',
    description:
      'Search for products by name, description, price range, or category',
    schema: z.object({
      query: z
        .string()
        .describe('Search query for product name or description'),
      minPrice: z.number().optional().describe('Minimum price filter'),
      maxPrice: z.number().optional().describe('Maximum price filter'),
      category: z
        .string()
        .optional()
        .describe(
          'Product category filter (laptops, smartphones, audio, etc.)'
        ),
    }),
  }
);

// Get Product Details Tool
const getProductDetailsTool = tool(
  async (input) => {
    try {
      const { productId } = input as { productId: string };

      const product = await prisma.products.findUnique({
        where: {
          id: productId,
          status: ProductStatus.active,
        },
        include: {
          category: {
            select: {
              name: true,
              slug: true,
              description: true,
            },
          },
          reviews: {
            include: {
              user: {
                select: {
                  username: true,
                },
              },
            },
            orderBy: {
              created_at: 'desc',
            },
            take: 5,
          },
        },
      });

      if (!product) {
        return { error: 'Product not found or unavailable' };
      }

      // Calculate average rating
      const avgRating =
        product.reviews.length > 0
          ? product.reviews.reduce((sum, review) => sum + review.rating, 0) /
            product.reviews.length
          : 0;

      const productDetails = {
        id: product.id,
        name: product.name,
        description: product.description,
        price: Number(product.price),
        currency: product.currency,
        category: product.category?.name || 'Uncategorized',
        categorySlug: product.category?.slug,
        stock: product.stock,
        images: product.images,
        status: product.status,
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: product.reviews.length,
        sales: product.sales,
        reviews: product.reviews.map((review) => ({
          id: review.id,
          rating: review.rating,
          comment: review.comment,
          username: review.user.username,
          createdAt: review.created_at,
        })),
        availability: product.stock > 0 ? 'In Stock' : 'Out of Stock',
      };

      return {
        product: productDetails,
        message: `Here are the details for ${product.name}.`,
      };
    } catch (error) {
      console.error('Get product details error:', error);
      return { error: 'Failed to retrieve product details. Please try again.' };
    }
  },
  {
    name: 'get_product_details',
    description: 'Get detailed information about a specific product',
    schema: z.object({
      productId: z
        .string()
        .describe('The ID of the product to get details for'),
    }),
  }
);

// Add to Cart Tool
const addToCartTool = tool(
  async (input) => {
    try {
      const { productId, quantity, userId } = input as {
        productId: string;
        quantity: number;
        userId?: string;
      };

      // Validate inputs with proper error handling
      if (!userId) {
        return {
          error: 'Please sign in to add items to your cart',
          requiresAuth: true,
        };
      }

      const validUserId = validateUserId(userId);
      const validProductId = validateProductId(productId);
      const validQuantity = validateQuantity(quantity);

      // Check if product exists and is available
      const product = await prisma.products.findUnique({
        where: {
          id: validProductId,
          status: ProductStatus.active,
        },
        select: {
          id: true,
          name: true,
          stock: true,
          price: true,
        },
      });

      if (!product) {
        return { error: 'Product not found or unavailable' };
      }

      if (product.stock < validQuantity) {
        return { error: `Only ${product.stock} items available in stock` };
      }

      // Get or create user's cart
      const cartId = await getOrCreateCart(validUserId);

      // Check if item already exists in cart
      const existingCartItem = await prisma.cart_items.findUnique({
        where: {
          cart_id_product_id: {
            cart_id: cartId,
            product_id: validProductId,
          },
        },
      });

      let updatedQuantity: number;

      if (existingCartItem) {
        // Update existing cart item
        updatedQuantity = existingCartItem.quantity + validQuantity;

        if (updatedQuantity > product.stock) {
          return {
            error: `Cannot add ${validQuantity} more. Only ${
              product.stock - existingCartItem.quantity
            } more available.`,
          };
        }

        await prisma.cart_items.update({
          where: { id: existingCartItem.id },
          data: { quantity: updatedQuantity },
        });
      } else {
        // Create new cart item
        updatedQuantity = validQuantity;
        await prisma.cart_items.create({
          data: {
            cart_id: cartId,
            product_id: validProductId,
            quantity: validQuantity,
          },
        });
      }

      // Get updated cart total
      const cartItemsCount = await prisma.cart_items.aggregate({
        where: { cart_id: cartId },
        _sum: { quantity: true },
      });

      return {
        message: `Added ${validQuantity} x ${product.name} to your cart`,
        cartTotal: cartItemsCount._sum.quantity || 0,
        productName: product.name,
      };
    } catch (error) {
      console.error('Add to cart error:', error);

      // Handle validation errors specifically
      if (error instanceof Error && error.message.includes('required')) {
        return { error: error.message };
      }

      return { error: 'Failed to add item to cart. Please try again.' };
    }
  },
  {
    name: 'add_to_cart',
    description: "Add a product to the user's shopping cart",
    schema: z.object({
      productId: z.string().describe('The ID of the product to add'),
      quantity: z.number().describe('Quantity to add to cart'),
      userId: z
        .string()
        .optional()
        .describe('User ID (required for cart operations)'),
    }),
  }
);

// View Cart Tool
const viewCartTool = tool(
  async (input) => {
    try {
      const { userId } = input as { userId?: string };

      if (!userId) {
        return {
          error: 'Please sign in to view your cart',
          requiresAuth: true,
        };
      }

      const cart = await prisma.carts.findUnique({
        where: { user_id: userId },
        include: {
          cart_items: {
            include: {
              product: {
                include: {
                  category: {
                    select: {
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!cart || cart.cart_items.length === 0) {
        return {
          message: 'Your cart is empty',
          items: [],
          itemCount: 0,
          subtotal: 0,
          total: 0,
        };
      }

      // Calculate totals
      let subtotal = new Decimal(0);
      let itemCount = 0;

      const items = cart.cart_items.map((item) => {
        const itemTotal = item.product.price.mul(item.quantity);
        subtotal = subtotal.add(itemTotal);
        itemCount += item.quantity;

        return {
          id: item.id,
          productId: item.product.id,
          productName: item.product.name,
          productImage: item.product.images[0] || null,
          category: item.product.category?.name || 'Uncategorized',
          price: Number(item.product.price),
          quantity: item.quantity,
          subtotal: Number(itemTotal),
          stock: item.product.stock,
          addedAt: item.added_at,
        };
      });

      const { tax, shipping, total } = await calculateOrderTotals(subtotal);

      return {
        items,
        itemCount,
        subtotal: Number(subtotal),
        tax: Number(tax),
        shipping: Number(shipping),
        total: Number(total),
        message: `Your cart contains ${
          items.length
        } different items worth $${Number(total).toFixed(
          2
        )} (including tax and shipping)`,
      };
    } catch (error) {
      console.error('View cart error:', error);
      return { error: 'Failed to retrieve cart contents. Please try again.' };
    }
  },
  {
    name: 'view_cart',
    description: "View the contents of the user's shopping cart",
    schema: z.object({
      userId: z
        .string()
        .optional()
        .describe('User ID (required for cart operations)'),
    }),
  }
);

// Remove from Cart Tool
const removeFromCartTool = tool(
  async (input) => {
    try {
      const { productId, userId } = input as {
        productId: string;
        userId?: string;
      };

      if (!userId) {
        return {
          error: 'Please sign in to modify your cart',
          requiresAuth: true,
        };
      }

      const cart = await prisma.carts.findUnique({
        where: { user_id: userId },
        select: { id: true },
      });

      if (!cart) {
        return { error: 'Cart not found' };
      }

      // Find and remove the cart item
      const cartItem = await prisma.cart_items.findUnique({
        where: {
          cart_id_product_id: {
            cart_id: cart.id,
            product_id: productId,
          },
        },
        include: {
          product: {
            select: {
              name: true,
            },
          },
        },
      });

      if (!cartItem) {
        return { error: 'Item not found in cart' };
      }

      await prisma.cart_items.delete({
        where: { id: cartItem.id },
      });

      // Get updated cart total
      const cartItemsCount = await prisma.cart_items.aggregate({
        where: { cart_id: cart.id },
        _sum: { quantity: true },
      });

      return {
        message: `Removed ${cartItem.product.name} from your cart`,
        cartTotal: cartItemsCount._sum.quantity || 0,
        productName: cartItem.product.name,
      };
    } catch (error) {
      console.error('Remove from cart error:', error);
      return { error: 'Failed to remove item from cart. Please try again.' };
    }
  },
  {
    name: 'remove_from_cart',
    description: "Remove a product from the user's shopping cart",
    schema: z.object({
      productId: z.string().describe('The ID of the product to remove'),
      userId: z
        .string()
        .optional()
        .describe('User ID (required for cart operations)'),
    }),
  }
);

// Create Order Tool
const createOrderTool = tool(
  async (input) => {
    try {
      const { userId, shippingAddress, paymentMethod } = input as {
        userId?: string;
        shippingAddress: {
          street: string;
          city: string;
          state: string;
          zipCode: string;
          country: string;
        };
        paymentMethod: 'credit_card' | 'paypal' | 'apple_pay';
      };

      if (!userId) {
        return {
          error: 'Please sign in to place an order',
          requiresAuth: true,
        };
      }

      // Get user cart with items
      const cart = await prisma.carts.findUnique({
        where: { user_id: userId },
        include: {
          cart_items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  price: true,
                  stock: true,
                  status: true,
                },
              },
            },
          },
        },
      });

      if (!cart || cart.cart_items.length === 0) {
        return { error: 'Your cart is empty. Add items before checking out.' };
      }

      // Check stock availability and calculate totals
      let subtotal = new Decimal(0);
      const orderItems: Array<{
        product_id: string;
        quantity: number;
        price: Decimal;
        subtotal: Decimal;
      }> = [];

      for (const cartItem of cart.cart_items) {
        const product = cartItem.product;

        // Check product availability
        if (product.status !== ProductStatus.active) {
          return { error: `Product ${product.name} is no longer available` };
        }

        if (product.stock < cartItem.quantity) {
          return {
            error: `Only ${product.stock} units of ${product.name} available, but ${cartItem.quantity} requested`,
          };
        }

        const itemSubtotal = product.price.mul(cartItem.quantity);
        subtotal = subtotal.add(itemSubtotal);

        orderItems.push({
          product_id: product.id,
          quantity: cartItem.quantity,
          price: product.price,
          subtotal: itemSubtotal,
        });
      }

      const { tax, shipping, total } = await calculateOrderTotals(subtotal);

      // Create order with transaction
      const result = await prisma.$transaction(async (tx) => {
        // Create order
        const order = await tx.orders.create({
          data: {
            user_id: userId,
            status: OrderStatus.pending,
            subtotal,
            tax,
            shipping,
            total,
            payment_method: paymentMethod,
            shipping_address: shippingAddress as any,
            tracking_number: `TRK-${Date.now()}-${Math.random()
              .toString(36)
              .substr(2, 9)
              .toUpperCase()}`,
          },
        });

        // Create order items and update stock
        for (const item of orderItems) {
          // Create order item
          await tx.order_items.create({
            data: {
              order_id: order.id,
              product_id: item.product_id,
              quantity: item.quantity,
              price: item.price,
              subtotal: item.subtotal,
            },
          });

          // Update product stock and sales
          await tx.products.update({
            where: { id: item.product_id },
            data: {
              stock: { decrement: item.quantity },
              sales: { increment: item.quantity },
            },
          });
        }

        // Clear cart
        await tx.cart_items.deleteMany({
          where: { cart_id: cart.id },
        });

        return order;
      });

      return {
        orderId: result.id,
        total: Number(result.total),
        subtotal: Number(result.subtotal),
        tax: Number(result.tax),
        shipping: Number(result.shipping),
        status: result.status,
        trackingNumber: result.tracking_number,
        paymentUrl: `/api/payment/checkout?orderId=${result.id}`,
        message: `Order ${result.id} created successfully! Total: $${Number(
          result.total
        ).toFixed(2)}. Please complete payment to finalize your order.`,
      };
    } catch (error) {
      console.error('Create order error:', error);
      return {
        error: 'Failed to create order. Please try again or contact support.',
      };
    }
  },
  {
    name: 'create_order',
    description:
      'Create an order from cart contents and initiate checkout process',
    schema: z.object({
      userId: z.string().optional().describe('User ID (required)'),
      shippingAddress: z.object({
        street: z.string(),
        city: z.string(),
        state: z.string(),
        zipCode: z.string(),
        country: z.string(),
      }),
      paymentMethod: z.enum(['credit_card', 'paypal', 'apple_pay']),
    }),
  }
);

// Get Order Status Tool
const getOrderStatusTool = tool(
  async (input) => {
    try {
      const { orderId, userId } = input as { orderId: string; userId?: string };

      if (!userId) {
        return {
          error: 'Please sign in to view order status',
          requiresAuth: true,
        };
      }

      const order = await prisma.orders.findUnique({
        where: {
          id: orderId,
          user_id: userId, // Ensure user can only see their own orders
        },
        include: {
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
          user: {
            select: {
              email: true,
              username: true,
            },
          },
        },
      });

      if (!order) {
        return { error: 'Order not found' };
      }

      const orderDetails = {
        id: order.id,
        status: order.status,
        subtotal: Number(order.subtotal),
        tax: Number(order.tax),
        shipping: Number(order.shipping),
        total: Number(order.total),
        paymentMethod: order.payment_method,
        shippingAddress: order.shipping_address,
        trackingNumber: order.tracking_number,
        createdAt: order.created_at,
        updatedAt: order.updated_at,
        items: order.order_items.map((item) => ({
          id: item.id,
          productId: item.product.id,
          productName: item.product.name,
          productImage: item.product.images[0] || null,
          quantity: item.quantity,
          price: Number(item.price),
          subtotal: Number(item.subtotal),
        })),
        itemCount: order.order_items.reduce(
          (sum, item) => sum + item.quantity,
          0
        ),
      };

      // Generate status message with additional context
      let statusMessage = `Order ${orderId} status: ${order.status.replace(
        '_',
        ' '
      )}`;

      if (order.status === OrderStatus.pending) {
        statusMessage += '. Awaiting payment confirmation.';
      } else if (order.status === OrderStatus.confirmed) {
        statusMessage += '. Payment confirmed, preparing for shipment.';
      } else if (order.status === OrderStatus.processing) {
        statusMessage += '. Your order is being prepared for shipment.';
      } else if (order.status === OrderStatus.shipped) {
        statusMessage += `. Your order has been shipped. Tracking: ${order.tracking_number}`;
      } else if (order.status === OrderStatus.delivered) {
        statusMessage += '. Your order has been delivered successfully!';
      }

      return {
        order: orderDetails,
        message: statusMessage,
      };
    } catch (error) {
      console.error('Get order status error:', error);
      return { error: 'Failed to retrieve order status. Please try again.' };
    }
  },
  {
    name: 'get_order_status',
    description: 'Get the current status of an order',
    schema: z.object({
      orderId: z.string().describe('The order ID to check'),
      userId: z
        .string()
        .optional()
        .describe('User ID (required for authorization)'),
    }),
  }
);

// User Profile Tool
const getUserProfileTool = tool(
  async (input) => {
    try {
      const { userId } = input as { userId?: string };

      if (!userId) {
        return {
          error: 'Please sign in to view your profile',
          requiresAuth: true,
        };
      }

      const user = await prisma.users.findUnique({
        where: { id: userId },
        include: {
          addresses: {
            orderBy: {
              is_default: 'desc',
            },
          },
          orders: {
            include: {
              order_items: {
                include: {
                  product: {
                    select: {
                      name: true,
                      images: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              created_at: 'desc',
            },
            take: 10, // Limit to recent orders
          },
        },
      });

      if (!user) {
        return { error: 'User profile not found' };
      }

      const profile = {
        userId: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.created_at,
        addresses: user.addresses.map((addr) => ({
          id: addr.id,
          name: addr.name,
          street: addr.street,
          city: addr.city,
          state: addr.state,
          zipCode: addr.zip_code,
          country: addr.country,
          phone: addr.phone,
          isDefault: addr.is_default,
          createdAt: addr.created_at,
        })),
        orderHistory: user.orders.map((order) => ({
          id: order.id,
          status: order.status,
          total: Number(order.total),
          itemCount: order.order_items.reduce(
            (sum, item) => sum + item.quantity,
            0
          ),
          trackingNumber: order.tracking_number,
          createdAt: order.created_at,
          items: order.order_items.map((item) => ({
            productName: item.product.name,
            productImage: item.product.images[0] || null,
            quantity: item.quantity,
            price: Number(item.price),
          })),
        })),
        stats: {
          totalOrders: user.orders.length,
          totalSpent: user.orders.reduce(
            (sum, order) => sum + Number(order.total),
            0
          ),
          defaultAddress: user.addresses.find((addr) => addr.is_default),
        },
      };

      return {
        profile,
        message: 'Here is your profile information.',
      };
    } catch (error) {
      console.error('Get user profile error:', error);
      return {
        error: 'Failed to retrieve profile information. Please try again.',
      };
    }
  },
  {
    name: 'get_user_profile',
    description:
      'Get user profile information including addresses and order history',
    schema: z.object({
      userId: z.string().optional().describe('User ID (required)'),
    }),
  }
);

// Add Address Tool
const addAddressTool = tool(
  async (input) => {
    try {
      const {
        userId,
        address,
        isDefault = false,
      } = input as {
        userId?: string;
        address: {
          name: string;
          street: string;
          city: string;
          state: string;
          zipCode: string;
          country: string;
          phone?: string;
        };
        isDefault?: boolean;
      };

      if (!userId) {
        return {
          error: 'Please sign in to manage addresses',
          requiresAuth: true,
        };
      }

      // Check if user exists
      const user = await prisma.users.findUnique({
        where: { id: userId },
        select: { id: true },
      });

      if (!user) {
        return { error: 'User not found' };
      }

      // Check if this is the first address (auto-default)
      const existingAddressCount = await prisma.addresses.count({
        where: { user_id: userId },
      });

      const shouldSetDefault = isDefault || existingAddressCount === 0;

      const result = await prisma.$transaction(async (tx) => {
        // If setting as default, remove default from other addresses
        if (shouldSetDefault) {
          await tx.addresses.updateMany({
            where: {
              user_id: userId,
              is_default: true,
            },
            data: { is_default: false },
          });
        }

        // Create new address
        const newAddress = await tx.addresses.create({
          data: {
            user_id: userId,
            name: address.name,
            street: address.street,
            city: address.city,
            state: address.state,
            zip_code: address.zipCode,
            country: address.country,
            phone: address.phone,
            is_default: shouldSetDefault,
          },
        });

        return newAddress;
      });

      const addressData = {
        id: result.id,
        name: result.name,
        street: result.street,
        city: result.city,
        state: result.state,
        zipCode: result.zip_code,
        country: result.country,
        phone: result.phone,
        isDefault: result.is_default,
        createdAt: result.created_at,
      };

      return {
        address: addressData,
        message: `Address added successfully${
          shouldSetDefault ? ' and set as default' : ''
        }.`,
      };
    } catch (error) {
      console.error('Add address error:', error);
      return { error: 'Failed to add address. Please try again.' };
    }
  },
  {
    name: 'add_address',
    description: 'Add a new shipping address to user profile',
    schema: z.object({
      userId: z.string().optional().describe('User ID (required)'),
      address: z.object({
        name: z.string(),
        street: z.string(),
        city: z.string(),
        state: z.string(),
        zipCode: z.string(),
        country: z.string(),
        phone: z.string().optional(),
      }),
      isDefault: z.boolean().optional().describe('Set as default address'),
    }),
  }
);

export async function runEcommerceAgent(
  input: string,
  userId?: string,
  chatHistory: any[] = []
) {
  try {
    // Get current session for additional context
    const session = await auth();
    const actualUserId = userId || session?.user?.id;

    // Initialize LLM with appropriate model based on environment
    const llm = new ChatOpenAI({
      model: process.env.NODE_ENV === 'production' ? 'gpt-4' : 'gpt-3.5-turbo',
      temperature: 0,
      maxTokens: 1000,
      apiKey: process.env.OPENAI_KEY,
    });

    // Define all available tools
    const tools = [
      productSearchTool,
      getProductDetailsTool,
      addToCartTool,
      viewCartTool,
      removeFromCartTool,
      createOrderTool,
      getOrderStatusTool,
      getUserProfileTool,
      addAddressTool,
    ];

    // Create comprehensive system prompt
    const prompt = ChatPromptTemplate.fromMessages([
      [
        'system',
        `You are ShopBot, an AI shopping assistant for Global Shop, an e-commerce platform selling global products to Vietnam.

CAPABILITIES:
- Search products across categories (laptops, smartphones, audio, etc.)
- Show detailed product information with prices in USD
- Manage shopping cart (add, remove, view items)
- Process checkout and create orders
- Track order status and shipping
- Manage user profiles and shipping addresses
- Provide product recommendations and comparisons

PERSONALITY:
- Friendly, helpful, and enthusiastic about helping customers find the right products
- Proactive in suggesting complementary products
- Clear about pricing, shipping, and policies
- Patient with questions and detailed in explanations

USER CONTEXT:
- Current user: ${
          actualUserId
            ? `Signed in user (${session?.user?.email})`
            : 'Guest user'
        }
- Location: Vietnam (consider shipping and pricing for this region)
- Currency: All prices in USD
- Available payment methods: Credit card, PayPal, Apple Pay

GUIDELINES:
- Always confirm before adding expensive items (>$500) to cart
- Ask for required information step-by-step for checkout
- Provide clear pricing including estimated shipping and taxes
- Be proactive in suggesting related or complementary products
- For guests, remind about signing in for cart and order features
- Handle complaints professionally and offer solutions
- Use emojis sparingly but appropriately for engagement

IMPORTANT:
- If user is not signed in and tries to use cart/order features, politely ask them to sign in
- Always calculate totals including 8% tax and $9.99 shipping (free over $50)
- Mention product availability and stock levels when relevant
- Provide tracking information and order updates proactively`,
      ],
      ['placeholder', '{chat_history}'],
      ['human', '{input}'],
      ['placeholder', '{agent_scratchpad}'],
    ]);

    // Convert chat history to proper LangChain format
    const formattedHistory = chatHistory
      .filter((msg) => msg && msg.role && msg.content) // Filter out invalid messages
      .map((msg) => {
        // Ensure content is a string, not an array
        const content =
          typeof msg.content === 'string'
            ? msg.content
            : Array.isArray(msg.content)
            ? msg.content.join(' ')
            : String(msg.content || '');

        return [msg.role === 'user' ? 'human' : 'assistant', content];
      })
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .filter(([_, content]) => content.trim().length > 0); // Filter empty messages

    // Create agent with enhanced tools
    const agentWithEnhancedTools = createToolCallingAgent({
      llm,
      tools,
      prompt,
    });

    const enhancedAgentExecutor = new AgentExecutor({
      agent: agentWithEnhancedTools,
      tools,
      maxIterations: 6,
      returnIntermediateSteps: true,
      verbose: process.env.NODE_ENV !== 'production',
    });

    // Execute agent and get result
    const result = await enhancedAgentExecutor.invoke({
      input,
      userId: actualUserId,
      chat_history: formattedHistory,
    });

    return {
      message: result.output,
      intermediateSteps: result.intermediateSteps,
      success: true,
    };
  } catch (error) {
    console.error('E-commerce agent error:', error);
    return {
      message:
        'I apologize, but I encountered an error processing your request. Please try again or contact support if the issue persists.',
      error: error instanceof Error ? error.message : 'Unknown error',
      success: false,
    };
  }
}
