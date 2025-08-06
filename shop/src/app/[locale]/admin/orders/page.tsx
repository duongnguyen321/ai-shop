'use client';

import { useState, useEffect } from 'react';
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
  Pagination,
  Spinner,
  Divider,
} from '@heroui/react';
import { useSession } from 'next-auth/react';
import {
  getOrders,
  getOrderById,
  updateOrderStatus,
  // addTrackingNumber,
  AdminOrder,
} from '@/actions/admin-orders';
import { OrderStatus } from '@prisma/client';

type Order = AdminOrder;

const ORDER_STATUSES = [
  OrderStatus.pending,
  OrderStatus.confirmed,
  OrderStatus.processing,
  OrderStatus.shipped,
  OrderStatus.delivered,
  OrderStatus.cancelled,
  OrderStatus.refunded,
];

export default function AdminOrdersPage() {
  const { data: _session } = useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  // Fetch orders from database
  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const response = await getOrders({
          search: searchQuery,
          status: statusFilter,
          dateRange: dateFilter as any,
          page,
          limit: 20,
        });

        setOrders(response.orders);
        setTotalPages(response.totalPages);
        setTotalCount(response.totalCount);
        setTotalRevenue(response.totalRevenue);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [page, searchQuery, statusFilter, dateFilter]);

  const handleUpdateStatus = async (
    orderId: string,
    newStatus: OrderStatus
  ) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      // Refresh orders list
      refreshOrdersList();
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const refreshOrdersList = async () => {
    try {
      const response = await getOrders({
        search: searchQuery,
        status: statusFilter,
        dateRange: dateFilter as any,
        page,
        limit: 20,
      });
      setOrders(response.orders);
      setTotalPages(response.totalPages);
      setTotalCount(response.totalCount);
      setTotalRevenue(response.totalRevenue);
    } catch (error) {
      console.error('Error refreshing orders:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case OrderStatus.pending:
        return 'warning';
      case OrderStatus.confirmed:
        return 'primary';
      case OrderStatus.processing:
        return 'secondary';
      case OrderStatus.shipped:
        return 'success';
      case OrderStatus.delivered:
        return 'success';
      case OrderStatus.cancelled:
        return 'danger';
      case OrderStatus.refunded:
        return 'danger';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    return status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.userName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'all' || order.status === statusFilter;
    // Add date filtering logic here if needed
    return matchesSearch && matchesStatus;
  });

  // Total revenue is now calculated server-side in the getOrders response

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
        <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
        <div className="text-sm text-gray-600">
          Total Orders: {totalCount} | Revenue: ${totalRevenue.toFixed(2)}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardBody className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {orders.filter((o) => o.status === OrderStatus.pending).length}
            </div>
            <div className="text-sm text-gray-600">Pending</div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {orders.filter((o) => o.status === OrderStatus.processing).length}
            </div>
            <div className="text-sm text-gray-600">Processing</div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {orders.filter((o) => o.status === OrderStatus.shipped).length}
            </div>
            <div className="text-sm text-gray-600">Shipped</div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {orders.filter((o) => o.status === OrderStatus.delivered).length}
            </div>
            <div className="text-sm text-gray-600">Delivered</div>
          </CardBody>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardBody>
          <div className="flex gap-4 items-end">
            <Input
              label="Search Orders"
              placeholder="Search by order ID, email, or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Select
              label="Status"
              placeholder="Filter by status"
              selectedKeys={statusFilter !== 'all' ? [statusFilter] : []}
              onSelectionChange={(keys) =>
                setStatusFilter((Array.from(keys)[0] as string) || 'all')
              }
              className="w-48"
            >
              <>
                <SelectItem key="all">All Status</SelectItem>
                {ORDER_STATUSES.map((status) => (
                  <SelectItem key={status}>{getStatusText(status)}</SelectItem>
                ))}
              </>
            </Select>
            <Select
              label="Date"
              placeholder="Filter by date"
              selectedKeys={dateFilter !== 'all' ? [dateFilter] : []}
              onSelectionChange={(keys) =>
                setDateFilter((Array.from(keys)[0] as string) || 'all')
              }
              className="w-48"
            >
              <SelectItem key="all">All Time</SelectItem>
              <SelectItem key="today">Today</SelectItem>
              <SelectItem key="week">This Week</SelectItem>
              <SelectItem key="month">This Month</SelectItem>
            </Select>
          </div>
        </CardBody>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">
            Orders ({filteredOrders.length})
          </h3>
        </CardHeader>
        <CardBody className="p-0">
          <Table aria-label="Orders table">
            <TableHeader>
              <TableColumn>ORDER ID</TableColumn>
              <TableColumn>CUSTOMER</TableColumn>
              <TableColumn>ITEMS</TableColumn>
              <TableColumn>TOTAL</TableColumn>
              <TableColumn>STATUS</TableColumn>
              <TableColumn>DATE</TableColumn>
              <TableColumn>ACTIONS</TableColumn>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <div>
                      <p className="font-mono text-sm">{order.id}</p>
                      {order.trackingNumber && (
                        <p className="text-xs text-gray-500">
                          Track: {order.trackingNumber}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{order.userName || 'N/A'}</p>
                      <p className="text-sm text-gray-500">{order.userEmail}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">
                        {order.items.length} item(s)
                      </p>
                      <p className="text-xs text-gray-500">
                        {order.items
                          .slice(0, 2)
                          .map((item) => item.productName)
                          .join(', ')}
                        {order.items.length > 2 && '...'}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">${order.total.toFixed(2)}</p>
                      <p className="text-xs text-gray-500">
                        {order.paymentMethod}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select
                      aria-label="Order status"
                      selectedKeys={[order.status]}
                      onSelectionChange={(keys) => {
                        const newStatus = Array.from(keys)[0] as OrderStatus;
                        handleUpdateStatus(order.id, newStatus);
                      }}
                      className="min-w-32"
                      size="sm"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <SelectItem key={status}>
                          {getStatusText(status)}
                        </SelectItem>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell>
                    {new Date(order.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="light"
                      onPress={async () => {
                        try {
                          const orderData = await getOrderById(order.id);
                          if (orderData) {
                            setSelectedOrder(orderData);
                            onOpen();
                          }
                        } catch (error) {
                          console.error('Error fetching order details:', error);
                        }
                      }}
                    >
                      View Details
                    </Button>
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

      {/* Order Details Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="3xl">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Order Details</ModalHeader>
              <ModalBody>
                {selectedOrder && (
                  <div className="space-y-6">
                    {/* Order Header */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold">
                          {selectedOrder.id}
                        </h3>
                        <p className="text-gray-600">
                          Placed on{' '}
                          {new Date(
                            selectedOrder.createdAt
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <Chip
                        color={getStatusColor(selectedOrder.status)}
                        variant="flat"
                      >
                        {getStatusText(selectedOrder.status)}
                      </Chip>
                    </div>

                    {/* Customer Info */}
                    <div>
                      <h4 className="font-medium mb-2">Customer Information</h4>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p>
                          <span className="font-medium">Name:</span>{' '}
                          {selectedOrder.userName || 'N/A'}
                        </p>
                        <p>
                          <span className="font-medium">Email:</span>{' '}
                          {selectedOrder.userEmail}
                        </p>
                      </div>
                    </div>

                    {/* Shipping Address */}
                    <div>
                      <h4 className="font-medium mb-2">Shipping Address</h4>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        {selectedOrder.shippingAddress ? (
                          <>
                            <p>{selectedOrder.shippingAddress.street}</p>
                            <p>
                              {selectedOrder.shippingAddress.city},{' '}
                              {selectedOrder.shippingAddress.state}{' '}
                              {selectedOrder.shippingAddress.zipCode}
                            </p>
                            <p>{selectedOrder.shippingAddress.country}</p>
                          </>
                        ) : (
                          <p className="text-gray-500">
                            No shipping address provided
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Order Items */}
                    <div>
                      <h4 className="font-medium mb-2">Order Items</h4>
                      <div className="border rounded-lg overflow-hidden">
                        <Table removeWrapper>
                          <TableHeader>
                            <TableColumn>PRODUCT</TableColumn>
                            <TableColumn>QUANTITY</TableColumn>
                            <TableColumn>PRICE</TableColumn>
                            <TableColumn>SUBTOTAL</TableColumn>
                          </TableHeader>
                          <TableBody>
                            {selectedOrder.items.map((item, index) => (
                              <TableRow key={index}>
                                <TableCell>{item.productName}</TableCell>
                                <TableCell>{item.quantity}</TableCell>
                                <TableCell>${item.price.toFixed(2)}</TableCell>
                                <TableCell>
                                  ${item.subtotal.toFixed(2)}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>

                    {/* Order Summary */}
                    <div>
                      <h4 className="font-medium mb-2">Order Summary</h4>
                      <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span>${selectedOrder.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tax:</span>
                          <span>${selectedOrder.tax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Shipping:</span>
                          <span>${selectedOrder.shipping.toFixed(2)}</span>
                        </div>
                        <Divider />
                        <div className="flex justify-between font-semibold text-lg">
                          <span>Total:</span>
                          <span>${selectedOrder.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Tracking Info */}
                    {selectedOrder.trackingNumber && (
                      <div>
                        <h4 className="font-medium mb-2">
                          Tracking Information
                        </h4>
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <p>
                            <span className="font-medium">
                              Tracking Number:
                            </span>{' '}
                            {selectedOrder.trackingNumber}
                          </p>
                          <p>
                            <span className="font-medium">Last Updated:</span>{' '}
                            {new Date(
                              selectedOrder.updatedAt
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose}>
                  Close
                </Button>
                {selectedOrder?.status === OrderStatus.processing && (
                  <Button
                    color="primary"
                    onPress={() => {
                      handleUpdateStatus(selectedOrder.id, OrderStatus.shipped);
                      onClose();
                    }}
                  >
                    Mark as Shipped
                  </Button>
                )}
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
