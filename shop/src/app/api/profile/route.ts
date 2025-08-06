import { validEmail } from '@/helpers/validate';
import type { NextRequest } from 'next/server';
import response from '../helpers/response';
import { getUserByEmail } from '../services/users.services';

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get('email');
  if (!email || !validEmail(email)) {
    return response({
      status: 400,
      message: 'Invalid email address'
    });
  }
  try {
    const user = await getUserByEmail(email);
    if (!user) {
      return response({
        status: 404,
        message: 'User not found'
      });
    }
    return response({
      status: 200,
      data: user
    });
  } catch (error) {
    return response({
      status: 400,
      message: error instanceof Error ? error.message : 'Unknown error',
      errors: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
