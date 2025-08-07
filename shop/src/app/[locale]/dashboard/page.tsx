'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { redirect } from '@/i18n/navigation';
import Text from '@/components/Text';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Chip,
  Divider,
  Spinner,
  Avatar,
} from '@heroui/react';
import {
  ShoppingCart,
  Receipt,
  AccountCircle,
  TrendingUp,
} from '@mui/icons-material';

interface UserOrder {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  items: Array<{
    productName: string;
    quantity: number;
    price: number;
  }>;
}

interface DashboardStats {
  totalOrders: number;
  totalSpent: number;
  recentOrders: UserOrder[];
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const t = useTranslations('Dashboard');
  // const tCommon = useTranslations('Common');

  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalSpent: 0,
    recentOrders: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      redirect({ href: '/auth/signin', locale: 'vi' });
    }
  }, [status]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (session?.user?.id) {
        try {
          // This would be a real API call in production
          // For now, using mock data
          setStats({
            totalOrders: 12,
            totalSpent: 2847.5,
            recentOrders: [
              {
                id: 'ORD-2024-001',
                total: 299.99,
                status: 'delivered',
                createdAt: new Date().toISOString(),
                items: [
                  {
                    productName: 'MacBook Pro 14"',
                    quantity: 1,
                    price: 299.99,
                  },
                ],
              },
              {
                id: 'ORD-2024-002',
                total: 149.5,
                status: 'shipped',
                createdAt: new Date(Date.now() - 86400000).toISOString(),
                items: [
                  { productName: 'AirPods Pro', quantity: 1, price: 149.5 },
                ],
              },
            ],
          });
        } catch (error) {
          console.error('Failed to fetch dashboard data:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    if (session) {
      fetchDashboardData();
    }
  }, [session]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'success';
      case 'shipped':
        return 'primary';
      case 'processing':
        return 'warning';
      case 'pending':
        return 'default';
      case 'cancelled':
        return 'danger';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    return status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Text
              as="h1"
              className="text-3xl font-bold text-gray-900 dark:text-white"
            >
              {t('title')}
            </Text>
            <Text as="p" className="text-gray-600 dark:text-gray-300 mt-2">
              {`${t('welcome')}, ${
                session.user?.name || session.user?.email || 'User'
              }!`}
            </Text>
          </div>
          <Avatar
            src={session.user?.image || undefined}
            name={session.user?.name || session.user?.email || 'User'}
            size="lg"
            isBordered
          />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardBody className="flex flex-row items-center gap-4">
              <div className="bg-primary-100 dark:bg-primary-900/30 p-3 rounded-lg">
                <ShoppingCart className="text-2xl text-primary-600 dark:text-primary-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {t('totalOrders')}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalOrders}
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex flex-row items-center gap-4">
              <div className="bg-success-100 dark:bg-success-900/30 p-3 rounded-lg">
                <TrendingUp className="text-2xl text-success-600 dark:text-success-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {t('totalSpent')}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  ${stats.totalSpent.toFixed(2)}
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex flex-row items-center gap-4">
              <div className="bg-secondary-100 dark:bg-secondary-900/30 p-3 rounded-lg">
                <AccountCircle className="text-2xl text-secondary-600 dark:text-secondary-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {t('accountInfo')}
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {session.user?.role || 'user'}
                </p>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex justify-between items-center">
            <Text
              as="h3"
              className="text-xl font-semibold text-gray-900 dark:text-white"
            >
              {t('recentOrders')}
            </Text>
            <Button variant="light" color="primary" size="sm">
              {t('viewAllOrders')}
            </Button>
          </CardHeader>
          <CardBody>
            {stats.recentOrders.length === 0 ? (
              <div className="text-center py-8">
                <Receipt className="text-4xl text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                <Text as="p" className="text-gray-500 dark:text-gray-400">
                  {t('noOrders')}
                </Text>
              </div>
            ) : (
              <div className="space-y-4">
                {stats.recentOrders.map((order) => (
                  <div key={order.id}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {t('orderNumber', {
                              orderId: order.id.split('-').pop() || 'N/A',
                            })}
                          </h4>
                          <Chip
                            color={getStatusColor(order.status)}
                            variant="flat"
                            size="sm"
                          >
                            {getStatusText(order.status)}
                          </Chip>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                          {t('orderDate', {
                            date: new Date(
                              order.createdAt
                            ).toLocaleDateString(),
                          })}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {order.items
                            .map((item) => item.productName)
                            .join(', ')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {t('orderTotal', { total: order.total.toFixed(2) })}
                        </p>
                      </div>
                    </div>
                    <Divider className="mt-4" />
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <Text
              as="h3"
              className="text-xl font-semibold text-gray-900 dark:text-white"
            >
              Quick Actions
            </Text>
          </CardHeader>
          <CardBody>
            <div className="flex gap-4 flex-wrap">
              <Button color="primary" variant="flat">
                {t('orderHistory')}
              </Button>
              <Button color="secondary" variant="flat">
                {t('profileSettings')}
              </Button>
              <Button variant="flat">Continue Shopping</Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
