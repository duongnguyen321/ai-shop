'use client';

import { useState } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Link } from '@/i18n/navigation';
import {
  Card,
  CardBody,
  CardHeader,
  Input,
  Button,
  Divider,
  Link as HeroLink,
} from '@heroui/react';
import { Store, Google, Visibility, VisibilityOff } from '@mui/icons-material';
import Text from '@/components/Text';

export default function SignInPage() {
  const router = useRouter();
  const t = useTranslations('Auth');
  const tCommon = useTranslations('Common');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(t('signInError'));
      } else {
        // Check user role and redirect accordingly
        const session = await getSession();
        if (session?.user?.role === 'admin' || session?.user?.role === 'superadmin') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      }
    } catch (error) {
      console.error('Sign in error:', error);
      setError(t('signInError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setIsLoading(true);
    
    try {
      await signIn('google', { callbackUrl: '/dashboard' });
    } catch (error) {
      console.error('Google sign in error:', error);
      setError(t('signInError'));
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-2xl font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
          >
            <Store className="text-3xl" />
            Global Shop
          </Link>
          <Text as="h2" className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">
            {t('signInTitle')}
          </Text>
        </div>

        <Card className="max-w-md mx-auto">
          <CardHeader className="flex flex-col gap-3 pb-6">
            <Button
              variant="bordered"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              startContent={<Google />}
              className="w-full"
            >
              <Text>{t('signInWithGoogle')}</Text>
            </Button>
            
            <div className="flex items-center gap-4 w-full">
              <Divider className="flex-1" />
              <span className="text-sm text-gray-500 dark:text-gray-400">
                <Text>{t('orContinueWith')}</Text>
              </span>
              <Divider className="flex-1" />
            </div>
          </CardHeader>

          <CardBody className="pt-0">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="email"
                label={<Text>{t('email')}</Text>}
                placeholder={t('emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                isRequired
                variant="bordered"
              />
              
              <Input
                label={<Text>{t('password')}</Text>}
                placeholder={t('passwordPlaceholder')}
                type={isPasswordVisible ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                isRequired
                variant="bordered"
                endContent={
                  <button
                    className="focus:outline-none"
                    type="button"
                    onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                  >
                    {isPasswordVisible ? (
                      <VisibilityOff className="text-2xl text-default-400 pointer-events-none" />
                    ) : (
                      <Visibility className="text-2xl text-default-400 pointer-events-none" />
                    )}
                  </button>
                }
              />

              {error && (
                <p className="text-sm text-danger">{error}</p>
              )}

              <Button
                type="submit"
                color="primary"
                size="lg"
                className="w-full"
                isLoading={isLoading}
              >
                <Text>{isLoading ? tCommon('loading') : t('signInButton')}</Text>
              </Button>

              <div className="text-center">
                <HeroLink as={Link} href="/auth/forgot-password" size="sm">
                  <Text>{t('forgotPassword')}</Text>
                </HeroLink>
              </div>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                <Text>{t('dontHaveAccount')}</Text>{' '}
                <HeroLink as={Link} href="/auth/signup" color="primary">
                  <Text>{t('signUp')}</Text>
                </HeroLink>
              </p>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}