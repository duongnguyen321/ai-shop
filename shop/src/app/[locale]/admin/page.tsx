'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Text from '@/components/Text';
import {
  Card,
  CardBody,
  CardHeader,
  Progress,
  Chip,
  Button,
  Spinner,
} from '@heroui/react';
import {
  People,
  Inventory,
  ShoppingCart,
  TrendingUp,
  AttachMoney,
  Assessment,
  Notifications,
} from '@mui/icons-material';
import { Link } from '@/i18n/navigation';

interface AdminStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  lowStockProducts: number;
  recentActivity: Array<{
    id: string;
    type: string;
    message: string;
    timestamp: string;
  }>;
}

export default function AdminDashboardPage() {
  const { data: session } = useSession();
  const t = useTranslations('Admin');
  // const tCommon = useTranslations('Common');

  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    lowStockProducts: 0,
    recentActivity: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        // Mock data - in production this would be real API calls
        setStats({
          totalUsers: 1247,
          totalProducts: 156,
          totalOrders: 3892,
          totalRevenue: 289750.5,
          pendingOrders: 23,
          lowStockProducts: 8,
          recentActivity: [
            {
              id: '1',
              type: 'order',
              message: 'New order #3893 placed by john@example.com',
              timestamp: new Date().toISOString(),
            },
            {
              id: '2',
              type: 'user',
              message: 'New user registered: jane@example.com',
              timestamp: new Date(Date.now() - 300000).toISOString(),
            },
            {
              id: '3',
              type: 'product',
              message: 'MacBook Pro stock is running low (3 remaining)',
              timestamp: new Date(Date.now() - 600000).toISOString(),
            },
            {
              id: '4',
              type: 'order',
              message: 'Order #3890 has been delivered',
              timestamp: new Date(Date.now() - 900000).toISOString(),
            },
          ],
        });
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'order':
        return <ShoppingCart className="text-lg" />;
      case 'user':
        return <People className="text-lg" />;
      case 'product':
        return <Inventory className="text-lg" />;
      default:
        return <Notifications className="text-lg" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'order':
        return 'primary';
      case 'user':
        return 'success';
      case 'product':
        return 'warning';
      default:
        return 'default';
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <Text
            as="h1"
            className="text-3xl font-bold text-gray-900 dark:text-white"
          >
            {t('dashboard')}
          </Text>
          <Text as="p" className="text-gray-600 dark:text-gray-300 mt-2">
            {`Welcome back, ${
              session?.user?.name || 'Admin'
            }! Here's your business overview.`}
          </Text>
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Last updated: {new Date().toLocaleString()}
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardBody className="flex flex-row items-center gap-4">
            <div className="bg-primary-100 dark:bg-primary-900/30 p-3 rounded-lg">
              <People className="text-2xl text-primary-600 dark:text-primary-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('totalUsers')}
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalUsers.toLocaleString()}
              </p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex flex-row items-center gap-4">
            <div className="bg-warning-100 dark:bg-warning-900/30 p-3 rounded-lg">
              <Inventory className="text-2xl text-warning-600 dark:text-warning-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('totalProducts')}
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalProducts}
              </p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex flex-row items-center gap-4">
            <div className="bg-secondary-100 dark:bg-secondary-900/30 p-3 rounded-lg">
              <ShoppingCart className="text-2xl text-secondary-600 dark:text-secondary-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('totalOrders')}
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.totalOrders.toLocaleString()}
              </p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex flex-row items-center gap-4">
            <div className="bg-success-100 dark:bg-success-900/30 p-3 rounded-lg">
              <AttachMoney className="text-2xl text-success-600 dark:text-success-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t('revenue')}
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                ${stats.totalRevenue.toLocaleString()}
              </p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex justify-between items-center">
            <Text as="h3" className="text-lg font-semibold">
              Quick Actions
            </Text>
          </CardHeader>
          <CardBody className="space-y-3">
            <Button
              as={Link}
              href="/admin/orders"
              variant="flat"
              color="primary"
              startContent={<ShoppingCart />}
              className="w-full justify-start"
            >
              {t('orderManagement')}
            </Button>
            <Button
              as={Link}
              href="/admin/products"
              variant="flat"
              color="warning"
              startContent={<Inventory />}
              className="w-full justify-start"
            >
              {t('productManagement')}
            </Button>
            <Button
              as={Link}
              href="/admin/users"
              variant="flat"
              color="secondary"
              startContent={<People />}
              className="w-full justify-start"
            >
              {t('userManagement')}
            </Button>
          </CardBody>
        </Card>

        {/* Alerts */}
        <Card>
          <CardHeader className="flex justify-between items-center">
            <Text as="h3" className="text-lg font-semibold">
              Alerts & Notifications
            </Text>
            <Chip color="danger" size="sm">
              {stats.pendingOrders + stats.lowStockProducts}
            </Chip>
          </CardHeader>
          <CardBody className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <ShoppingCart className="text-orange-600 dark:text-orange-400" />
              <div>
                <p className="text-sm font-medium text-orange-800 dark:text-orange-300">
                  {stats.pendingOrders} {t('pending')} Orders
                </p>
                <p className="text-xs text-orange-600 dark:text-orange-400">
                  Require immediate attention
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <Inventory className="text-red-600 dark:text-red-400" />
              <div>
                <p className="text-sm font-medium text-red-800 dark:text-red-300">
                  {stats.lowStockProducts} Low Stock Items
                </p>
                <p className="text-xs text-red-600 dark:text-red-400">
                  Need restocking soon
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <Text as="h3" className="text-lg font-semibold">
              Recent Activity
            </Text>
          </CardHeader>
          <CardBody>
            <div className="space-y-3">
              {stats.recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <Chip
                    color={getActivityColor(activity.type) as any}
                    variant="flat"
                    size="sm"
                    startContent={getActivityIcon(activity.type)}
                  >
                    {activity.type}
                  </Chip>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-white">
                      {activity.message}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(activity.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex justify-between items-center">
            <Text as="h3" className="text-lg font-semibold">
              Sales Performance
            </Text>
            <TrendingUp className="text-success-600 dark:text-success-400" />
          </CardHeader>
          <CardBody className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Monthly Goal
                </span>
                <span className="text-sm font-medium">85%</span>
              </div>
              <Progress color="success" value={85} className="h-2" />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Customer Satisfaction
                </span>
                <span className="text-sm font-medium">92%</span>
              </div>
              <Progress color="primary" value={92} className="h-2" />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Order Fulfillment
                </span>
                <span className="text-sm font-medium">78%</span>
              </div>
              <Progress color="warning" value={78} className="h-2" />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex justify-between items-center">
            <Text as="h3" className="text-lg font-semibold">
              System Status
            </Text>
            <Assessment className="text-primary-600 dark:text-primary-400" />
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Database
              </span>
              <Chip color="success" variant="flat" size="sm">
                Online
              </Chip>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Payment Gateway
              </span>
              <Chip color="success" variant="flat" size="sm">
                Active
              </Chip>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Email Service
              </span>
              <Chip color="success" variant="flat" size="sm">
                Running
              </Chip>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Cache
              </span>
              <Chip color="warning" variant="flat" size="sm">
                High Load
              </Chip>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
