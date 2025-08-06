import { PrismaClient, Prisma } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

// Helper function to generate random data
function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

async function main() {
  // Clear existing data
  await prisma.reviews.deleteMany()
  await prisma.cart_items.deleteMany()
  await prisma.carts.deleteMany()
  await prisma.order_items.deleteMany()
  await prisma.orders.deleteMany()
  await prisma.products.deleteMany()
  await prisma.categories.deleteMany()
  await prisma.addresses.deleteMany()
  await prisma.users.deleteMany()

  // Create Categories
  const categories = await prisma.categories.createMany({
    data: [
      { 
        name: 'Electronics', 
        description: 'Latest electronic devices and gadgets', 
        slug: 'electronics' 
      },
      { 
        name: 'Fashion', 
        description: 'Trendy clothing and accessories', 
        slug: 'fashion' 
      },
      { 
        name: 'Home & Kitchen', 
        description: 'Home essentials and decor', 
        slug: 'home-kitchen' 
      },
      { 
        name: 'Books', 
        description: 'Books across various genres', 
        slug: 'books' 
      },
      { 
        name: 'Sports & Outdoors', 
        description: 'Sports equipment and outdoor gear', 
        slug: 'sports-outdoors' 
      }
    ]
  })

  // Fetch created categories to get their IDs
  const fetchedCategories = await prisma.categories.findMany()
  const categoryMap = fetchedCategories.reduce((acc, cat) => {
    acc[cat.name] = cat.id
    return acc
  }, {} as Record<string, string>)

  // Create Users
  const hashedPassword = await hash('password123', 10)
  const users = await prisma.users.createMany({
    data: [
      {
        username: 'admin',
        email: 'admin@globalshop.com',
        password: hashedPassword,
        role: 'admin'
      },
      {
        username: 'superadmin',
        email: 'superadmin@globalshop.com',
        password: hashedPassword,
        role: 'superadmin'
      },
      {
        username: 'johndoe',
        email: 'johndoe@example.com',
        password: hashedPassword,
        role: 'user'
      },
      {
        username: 'janedoe',
        email: 'janedoe@example.com',
        password: hashedPassword,
        role: 'user'
      }
    ]
  })

  // Fetch created users to get their IDs
  const fetchedUsers = await prisma.users.findMany()
  const userMap = fetchedUsers.reduce((acc, user) => {
    acc[user.username] = user.id
    return acc
  }, {} as Record<string, string>)

  // Create Products
  const products = await prisma.products.createMany({
    data: [
      // Electronics
      {
        name: 'Apple iPhone 13 Pro',
        description: 'Latest Apple smartphone with advanced camera system',
        price: 999.99,
        category_id: categoryMap['Electronics'],
        stock: 50,
        images: ['iphone13pro.jpg'],
        status: 'active'
      },
      {
        name: 'Samsung 4K Smart TV',
        description: 'Ultra HD Smart TV with HDR and Smart Features',
        price: 599.99,
        category_id: categoryMap['Electronics'],
        stock: 30,
        images: ['samsung-tv.jpg'],
        status: 'active'
      },
      {
        name: 'Sony Noise Cancelling Headphones',
        description: 'Premium wireless headphones with noise cancellation',
        price: 349.99,
        category_id: categoryMap['Electronics'],
        stock: 40,
        images: ['sony-headphones.jpg'],
        status: 'active'
      },
      // Fashion
      {
        name: 'Nike Air Max 270',
        description: 'Comfortable and stylish Nike running shoes',
        price: 150.00,
        category_id: categoryMap['Fashion'],
        stock: 100,
        images: ['nike-airmax.jpg'],
        status: 'active'
      },
      {
        name: 'Zara Casual Blazer',
        description: 'Elegant casual blazer for men',
        price: 129.99,
        category_id: categoryMap['Fashion'],
        stock: 60,
        images: ['zara-blazer.jpg'],
        status: 'active'
      },
      // Home & Kitchen
      {
        name: 'KitchenAid Stand Mixer',
        description: 'Professional stand mixer for baking enthusiasts',
        price: 399.99,
        category_id: categoryMap['Home & Kitchen'],
        stock: 25,
        images: ['kitchenaid-mixer.jpg'],
        status: 'active'
      },
      {
        name: 'Smart WiFi Coffee Maker',
        description: 'Programmable coffee maker with smartphone control',
        price: 199.99,
        category_id: categoryMap['Home & Kitchen'],
        stock: 40,
        images: ['smart-coffee-maker.jpg'],
        status: 'active'
      },
      // Books
      {
        name: 'Atomic Habits by James Clear',
        description: 'Bestselling book on habit formation and personal development',
        price: 24.99,
        category_id: categoryMap['Books'],
        stock: 200,
        images: ['atomic-habits.jpg'],
        status: 'active'
      },
      {
        name: 'The Psychology of Money',
        description: 'Insightful book about financial behavior and wealth',
        price: 19.99,
        category_id: categoryMap['Books'],
        stock: 150,
        images: ['psychology-money.jpg'],
        status: 'active'
      },
      // Sports & Outdoors
      {
        name: 'Wilson Pro Tennis Racket',
        description: 'Professional tennis racket for advanced players',
        price: 249.99,
        category_id: categoryMap['Sports & Outdoors'],
        stock: 35,
        images: ['wilson-racket.jpg'],
        status: 'active'
      }
    ]
  })

  // Fetch created products to get their IDs
  const fetchedProducts = await prisma.products.findMany()
  const productMap = fetchedProducts.reduce((acc, product) => {
    acc[product.name] = product.id
    return acc
  }, {} as Record<string, string>)

  // Create Addresses
  const addresses = await prisma.addresses.createMany({
    data: [
      {
        user_id: userMap['johndoe'],
        name: 'John Doe',
        street: '123 Nguyen Trai Street',
        city: 'Ho Chi Minh City',
        state: 'Ho Chi Minh',
        zip_code: '700000',
        country: 'Vietnam',
        phone: '+84 90 123 4567',
        is_default: true
      },
      {
        user_id: userMap['janedoe'],
        name: 'Jane Doe',
        street: '456 Le Loi Avenue',
        city: 'Hanoi',
        state: 'Hanoi',
        zip_code: '100000',
        country: 'Vietnam',
        phone: '+84 91 234 5678',
        is_default: true
      }
    ]
  })

  // Create Orders
  const orders = await prisma.orders.createMany({
    data: [
      {
        user_id: userMap['johndoe'],
        status: 'confirmed',
        subtotal: 1149.98,
        tax: 57.50,
        shipping: 25.00,
        total: 1232.48,
        payment_method: 'Credit Card',
        shipping_address: JSON.stringify({
          street: '123 Nguyen Trai Street',
          city: 'Ho Chi Minh City',
          country: 'Vietnam'
        }),
        tracking_number: 'GS12345678'
      }
    ]
  })

  // Fetch created orders to get their IDs
  const fetchedOrders = await prisma.orders.findMany()
  const orderMap = fetchedOrders.reduce((acc, order) => {
    acc[order.tracking_number || ''] = order.id
    return acc
  }, {} as Record<string, string>)

  // Create Order Items
  const orderItems = await prisma.order_items.createMany({
    data: [
      {
        order_id: orderMap['GS12345678'],
        product_id: productMap['Apple iPhone 13 Pro'],
        quantity: 1,
        price: 999.99,
        subtotal: 999.99
      },
      {
        order_id: orderMap['GS12345678'],
        product_id: productMap['Nike Air Max 270'],
        quantity: 1,
        price: 150.00,
        subtotal: 150.00
      }
    ]
  })

  // Create Reviews
  const reviews = await prisma.reviews.createMany({
    data: [
      {
        product_id: productMap['Apple iPhone 13 Pro'],
        user_id: userMap['johndoe'],
        rating: 5,
        comment: 'Amazing phone with incredible camera and performance!'
      },
      {
        product_id: productMap['Nike Air Max 270'],
        user_id: userMap['janedoe'],
        rating: 4,
        comment: 'Very comfortable running shoes, true to size.'
      }
    ]
  })

  console.log('Seed data created successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })