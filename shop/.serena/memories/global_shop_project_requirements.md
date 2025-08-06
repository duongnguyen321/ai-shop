# Global Shop - AI-Powered E-Commerce Platform Requirements

## Project Overview

Global Shop is an innovative AI-powered e-commerce platform that sells products from global markets to Vietnam. The unique selling point is that ALL user interactions happen through an AI chat interface - no traditional UI forms or buttons for e-commerce actions.

## Architecture Requirements

### Technology Stack
- **Frontend**: Next.js with App Router (use server components)
- **AI/Chat**: Langchain + OpenAI + DeepSeek API keys
- **Authentication**: NextAuth.js with OAuth and email/password
- **Payment**: Stripe integration
- **Database**: Prisma with PostgreSQL
- **UI**: Single homepage with centered textarea for AI chat

### Page Structure (Simplified)
**Keep ONLY these routes:**
- `/` - Homepage with AI chat interface
- `/admin/users` - Admin user management
- `/admin/products` - Admin product management  
- `/admin/orders` - Admin order management

**DELETE all other pages/routes**

## Core Functionality

### Homepage (`/`)
- **Single screen** with textarea in **top-center** of screen
- Users interact with AI assistant through chat
- All e-commerce actions handled via AI conversation
- No traditional e-commerce UI elements

### AI Chat Capabilities (via Langchain Tools)
The AI assistant can perform ALL e-commerce functions through natural language:

1. **Authentication Functions**
   - OAuth login (Google, GitHub, Auth0)
   - Email/password registration
   - Email/password login
   - Profile updates

2. **Product Functions**
   - Get list of products (with filters, search, categories)
   - Show detailed product information
   - Product recommendations
   - Product comparisons

3. **Shopping Cart Functions**
   - Add products to cart
   - Remove products from cart
   - View cart contents
   - Update quantities
   - Clear cart

4. **Checkout Functions**
   - Process checkout using Stripe
   - Apply discount codes
   - Calculate shipping
   - Payment processing

5. **Order Management**
   - Track order status
   - View order history
   - Get shipping updates
   - Admin: Update order status

6. **User Management**
   - Update profile information
   - Add new shipping addresses
   - Change default address
   - View purchase history

7. **Admin Functions** (role-based)
   - Manage products (CRUD)
   - Manage orders (status updates)
   - Manage users
   - View analytics

### Admin Pages
- **`/admin/users`** - User management dashboard
- **`/admin/products`** - Product inventory management
- **`/admin/orders`** - Order processing and status management

## Technical Implementation

### AI Integration Requirements
- Use **Context7** to research Langchain integration patterns
- Use **Context7** to research Stripe integration methods
- Create Langchain tools for each e-commerce function
- Implement streaming chat responses
- Handle tool execution and results display

### Database Schema Extensions
Extend current Prisma schema to include:
- Products table (name, description, price, images, stock, category)
- Categories table
- Cart/CartItems tables
- Orders table
- OrderItems table
- Addresses table
- Payment transactions table

### API Requirements
- All APIs must use Next.js "use server" directive
- Server actions for all e-commerce operations
- Integration with OpenAI/DeepSeek for chat
- Stripe webhook handling for payment confirmations

## User Experience Flow

1. User visits homepage (`/`)
2. Sees centered textarea with AI assistant prompt
3. Types natural language requests like:
   - "Show me laptops under $1000"
   - "Add the MacBook Pro to my cart"
   - "I want to checkout with my saved address"
   - "Track my order #12345"
4. AI processes request using appropriate Langchain tool
5. Returns results in conversational format
6. User continues conversation to complete actions

## Business Logic

- **Target Market**: Global products → Vietnam customers
- **Payment**: Stripe for international transactions
- **Shipping**: Integration with logistics providers
- **Admin Role**: Can manage all aspects through admin pages AND AI chat
- **User Roles**: Standard users can only perform customer actions
- **Authentication**: Required for cart, checkout, orders, profile management
- **Guest Experience**: Can browse products, must register/login for transactions

## Development Priorities

1. **Phase 1**: Clean up existing structure, implement basic AI chat
2. **Phase 2**: Create Langchain tools for core e-commerce functions
3. **Phase 3**: Integrate Stripe payment processing
4. **Phase 4**: Build admin dashboards
5. **Phase 5**: Add advanced features (recommendations, analytics)

This revolutionary approach eliminates traditional e-commerce UI complexity and creates a conversational shopping experience powered by AI.