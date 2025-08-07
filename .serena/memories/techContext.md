# Technology Stack

## Frontend
- **Framework**: Next.js 14.1.4 with App Router
- **Language**: TypeScript
- **UI Components**: HeroUI React (v2.7.9) + Tailwind CSS 
- **State Management**: React hooks (useState, useEffect)
- **Animations**: Framer Motion
- **Styling**: SCSS + Tailwind CSS + PostCSS

## Backend
- **Runtime**: Node.js
- **Database**: Prisma ORM with PostgreSQL
- **Authentication**: NextAuth v5 (beta) with Prisma adapter
- **Payments**: Stripe integration
- **Email**: Nodemailer
- **Caching**: Redis
- **File Processing**: Sharp (images)

## AI/ML
- **LangChain**: Core + OpenAI integration
- **AI SDK**: Vercel AI SDK v5.0.4
- **LLM Integration**: OpenAI models via LangChain

## Internationalization  
- **Framework**: next-intl v4.3.4
- **Languages**: English (en) + Vietnamese (vi)
- **Message Files**: JSON structure in `/src/messages/`

## Development Tools
- **Linting**: ESLint + TypeScript ESLint
- **Formatting**: Prettier
- **Package Manager**: npm (based on package.json)
- **Development**: tsx for TypeScript execution

## Key Dependencies
- Authentication: @auth/core, @auth/prisma-adapter 
- Database: @prisma/client, prisma
- Payments: @stripe/stripe-js, stripe
- Validation: zod + zod-to-json-schema
- Utilities: clsx, tailwind-merge, moment