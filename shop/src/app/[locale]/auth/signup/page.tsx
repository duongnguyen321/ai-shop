'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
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

export default function SignUpPage() {
  const router = useRouter();
  const t = useTranslations('Auth');
  const tCommon = useTranslations('Common');
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
  });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.email) {
      setError(t('emailRequired'));
      return false;
    }
    if (!formData.password) {
      setError(t('passwordRequired'));
      return false;
    }
    if (formData.password.length < 8) {
      setError(t('weakPassword'));
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError(t('passwordMismatch'));
      return false;
    }
    if (!formData.email.includes('@')) {
      setError(t('invalidEmail'));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // Auto sign in after successful registration
        const result = await signIn('credentials', {
          email: formData.email,
          password: formData.password,
          redirect: false,
        });

        if (result?.ok) {
          router.push('/dashboard');
        }
      } else {
        setError(data.message || t('signUpError'));
      }
    } catch (error) {
      console.error('Sign up error:', error);
      setError(t('signUpError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError('');
    setIsLoading(true);
    
    try {
      await signIn('google', { callbackUrl: '/dashboard' });
    } catch (error) {
      console.error('Google sign up error:', error);
      setError(t('signUpError'));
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
            {t('signUpTitle')}
          </Text>
        </div>

        <Card className="max-w-md mx-auto">
          <CardHeader className="flex flex-col gap-3 pb-6">
            <Button
              variant="bordered"
              onClick={handleGoogleSignUp}
              disabled={isLoading}
              startContent={<Google />}
              className="w-full"
            >
              <Text>{t('signUpWithGoogle')}</Text>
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
                type="text"
                label={tCommon('name')}
                placeholder="Enter your name"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                variant="bordered"
              />

              <Input
                type="email"
                label={<Text>{t('email')}</Text>}
                placeholder={t('emailPlaceholder')}
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                isRequired
                variant="bordered"
              />
              
              <Input
                label={<Text>{t('password')}</Text>}
                placeholder={t('passwordPlaceholder')}
                type={isPasswordVisible ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => handleChange('password', e.target.value)}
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

              <Input
                label={<Text>{t('confirmPassword')}</Text>}
                placeholder={t('confirmPasswordPlaceholder')}
                type={isConfirmPasswordVisible ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                isRequired
                variant="bordered"
                endContent={
                  <button
                    className="focus:outline-none"
                    type="button"
                    onClick={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)}
                  >
                    {isConfirmPasswordVisible ? (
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
                {isLoading ? tCommon('loading') : t('signUpButton')}
              </Button>

              <div className="text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {t('termsAndConditions')}
                </p>
              </div>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('alreadyHaveAccount')}{' '}
                <HeroLink as={Link} href="/auth/signin" color="primary">
                  {t('signIn')}
                </HeroLink>
              </p>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}