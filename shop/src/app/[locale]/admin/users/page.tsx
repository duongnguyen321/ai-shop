'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import {
  Card,
  CardBody,
  CardHeader,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  Button,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Input,
  Select,
  SelectItem,
  Avatar,
  Pagination,
  Spinner,
} from '@heroui/react';
import { useSession } from 'next-auth/react';
import {
  getUsers,
  getUserById,
  updateUserStatus,
  AdminUser,
} from '@/actions/admin-users';
// import { UserRoleTypes } from '@prisma/client';
import Text from '@/components/Text';

type User = AdminUser;

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const t = useTranslations('Admin');
  const tCommon = useTranslations('Common');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  // Fetch users from database
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      try {
        const response = await getUsers({
          search: searchQuery,
          role: roleFilter,
          status: statusFilter,
          page,
          limit: 20,
        });

        setUsers(response.users);
        setTotalPages(response.totalPages);
        setTotalCount(response.totalCount);
      } catch (error) {
        console.error('Error fetching users:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [page, searchQuery, roleFilter, statusFilter]);

  const handleUserAction = async (
    user: User,
    action: 'view' | 'edit' | 'suspend' | 'activate'
  ) => {
    if (action === 'view' || action === 'edit') {
      // Fetch fresh user data
      try {
        const userData = await getUserById(user.id);
        if (userData) {
          setSelectedUser(userData);
          onOpen();
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    } else {
      // Handle suspend/activate
      const newStatus = action === 'suspend' ? 'suspended' : 'active';
      try {
        await updateUserStatus(user.id, newStatus);
        // Refresh the users list
        const response = await getUsers({
          search: searchQuery,
          role: roleFilter,
          status: statusFilter,
          page,
          limit: 20,
        });
        setUsers(response.users);
        setTotalPages(response.totalPages);
        setTotalCount(response.totalCount);
      } catch (error) {
        console.error('Error updating user status:', error);
      }
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'superadmin':
        return 'danger';
      case 'admin':
        return 'warning';
      case 'user':
        return 'primary';
      default:
        return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'suspended':
        return 'danger';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus =
      statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Text as="h1" className="text-2xl font-bold text-gray-900">
          {t('userManagement')}
        </Text>
        <div className="text-sm text-gray-600">
          {t('totalUsers')}: {totalCount}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardBody>
          <div className="flex gap-4 items-end">
            <Input
              label={t('searchUsers')}
              placeholder={t('searchUsersPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Select
              label={t('role')}
              placeholder={t('filterByRole')}
              selectedKeys={roleFilter !== 'all' ? [roleFilter] : []}
              onSelectionChange={(keys) =>
                setRoleFilter((Array.from(keys)[0] as string) || 'all')
              }
              className="w-48"
            >
              <SelectItem key="all">{t('allRoles')}</SelectItem>
              <SelectItem key="user">{t('user')}</SelectItem>
              <SelectItem key="admin">{t('admin')}</SelectItem>
              <SelectItem key="superadmin">{t('superAdmin')}</SelectItem>
            </Select>
            <Select
              label={t('status')}
              placeholder={t('filterByStatus')}
              selectedKeys={statusFilter !== 'all' ? [statusFilter] : []}
              onSelectionChange={(keys) =>
                setStatusFilter((Array.from(keys)[0] as string) || 'all')
              }
              className="w-48"
            >
              <SelectItem key="all">{t('allStatus')}</SelectItem>
              <SelectItem key="active">{t('active')}</SelectItem>
              <SelectItem key="suspended">{t('suspended')}</SelectItem>
              <SelectItem key="pending">{t('pending')}</SelectItem>
            </Select>
          </div>
        </CardBody>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <Text as="h3" className="text-lg font-semibold">
            {t('users')} ({filteredUsers.length.toString()})
          </Text>
        </CardHeader>
        <CardBody className="p-0">
          <Table aria-label="Users table">
            <TableHeader>
              <TableColumn>{t('USER')}</TableColumn>
              <TableColumn>{t('ROLE')}</TableColumn>
              <TableColumn>{t('status')}</TableColumn>
              <TableColumn>{t('ORDERS')}</TableColumn>
              <TableColumn>{t('TOTAL_SPENT')}</TableColumn>
              <TableColumn>{t('LAST_LOGIN')}</TableColumn>
              <TableColumn>{t('actions')}</TableColumn>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={user.image || undefined}
                        name={user.name || user.email}
                        size="sm"
                      />
                      <div>
                        <p className="font-medium">{user.name || 'N/A'}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Chip
                      color={getRoleColor(user.role)}
                      variant="flat"
                      size="sm"
                    >
                      {user.role}
                    </Chip>
                  </TableCell>
                  <TableCell>
                    <Chip
                      color={getStatusColor(user.status)}
                      variant="flat"
                      size="sm"
                    >
                      {user.status}
                    </Chip>
                  </TableCell>
                  <TableCell>{user.orders}</TableCell>
                  <TableCell>${user.totalSpent.toFixed(2)}</TableCell>
                  <TableCell>
                    {user.lastLogin
                      ? new Date(user.lastLogin).toLocaleDateString()
                      : t('never')}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="light"
                        onPress={() => handleUserAction(user, 'view')}
                      >
                        {t('view')}
                      </Button>
                      {session?.user?.role === 'superadmin' && (
                        <>
                          {user.status === 'active' ? (
                            <Button
                              size="sm"
                              color="danger"
                              variant="light"
                              onPress={() => handleUserAction(user, 'suspend')}
                            >
                              {t('suspend')}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              color="success"
                              variant="light"
                              onPress={() => handleUserAction(user, 'activate')}
                            >
                              {t('activate')}
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination total={totalPages} page={page} onChange={setPage} />
        </div>
      )}

      {/* User Details Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="2xl">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>{t('userDetails')}</ModalHeader>
              <ModalBody>
                {selectedUser && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <Avatar
                        src={selectedUser.image || undefined}
                        name={selectedUser.name || selectedUser.email}
                        size="lg"
                      />
                      <div>
                        <h3 className="text-lg font-semibold">
                          {selectedUser.name || 'N/A'}
                        </h3>
                        <p className="text-gray-600">{selectedUser.email}</p>
                        <div className="flex gap-2 mt-2">
                          <Chip
                            color={getRoleColor(selectedUser.role)}
                            variant="flat"
                            size="sm"
                          >
                            {selectedUser.role}
                          </Chip>
                          <Chip
                            color={getStatusColor(selectedUser.status)}
                            variant="flat"
                            size="sm"
                          >
                            {selectedUser.status}
                          </Chip>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          {t('memberSince')}
                        </p>
                        <p className="text-gray-900">
                          {new Date(
                            selectedUser.createdAt
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          {t('lastLogin')}
                        </p>
                        <p className="text-gray-900">
                          {selectedUser.lastLogin
                            ? new Date(
                                selectedUser.lastLogin
                              ).toLocaleDateString()
                            : t('never')}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          {t('totalOrders')}
                        </p>
                        <p className="text-gray-900">{selectedUser.orders}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          {t('totalSpent')}
                        </p>
                        <p className="text-gray-900">
                          ${selectedUser.totalSpent.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose}>
                  {tCommon('close')}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
