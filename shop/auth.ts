import NextAuth from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import prisma from '@/prisma';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import GitHub from 'next-auth/providers/github';
import Auth0 from 'next-auth/providers/auth0';
import bcrypt from 'bcryptjs';

declare module 'next-auth' {
  interface User {
    role?: string;
  }
}

declare module '@auth/core/jwt' {
  interface JWT {
    role?: string;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [
    Google({
      clientId: process.env.ID_GOOGLE!,
      clientSecret: process.env.SECRET_GOOGLE!,
    }),
    GitHub({
      clientId: process.env.ID_GITHUB!,
      clientSecret: process.env.SECRET_GITHUB!,
    }),
    Auth0({
      clientId: process.env.ID_AUTH0!,
      clientSecret: process.env.SECRET_AUTH0!,
      issuer: process.env.ISSUER_AUTH0!,
    }),
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.users.findUnique({
          where: {
            email: credentials.email as string,
          },
        });

        if (!user) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.username,
          role: user.role,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async signIn({ user, account }) {
      // For OAuth providers, ensure user has a role
      if (account?.provider !== 'credentials' && user.email) {
        // Check if user exists in our database
        const existingUser = await prisma.users.findUnique({
          where: { email: user.email },
        });

        if (!existingUser) {
          // Create user with default role for OAuth sign-ins
          await prisma.users.create({
            data: {
              email: user.email,
              username: user.name || user.email.split('@')[0],
              password: '', // OAuth users don't have passwords
              role: 'user',
            },
          });
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
      }
      
      // For OAuth users, fetch role from database
      if (!token.role && token.email) {
        const dbUser = await prisma.users.findUnique({
          where: { email: token.email },
        });
        if (dbUser) {
          token.role = dbUser.role;
        }
      }
      
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!;
        (session.user as any).role = token.role || 'user';
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
});
