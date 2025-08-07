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
  Textarea,
  Select,
  SelectItem,
  Image,
  Pagination,
  Spinner,
} from '@heroui/react';
// import { useSession } from 'next-auth/react';
import {
  getProducts,
  getProductById,
  // createProduct,
  updateProduct,
  updateProductStatus,
  deleteProduct,
  getProductCategories,
  AdminProduct,
} from '@/actions/admin-products';
import { ProductStatus } from '@prisma/client';
import Text from '@/components/Text';

type Product = AdminProduct;

export default function AdminProductsPage() {
  // const { data: _session } = useSession();
  const t = useTranslations('Admin');
  const tCommon = useTranslations('Common');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState<
    { id: string; name: string; slug: string; productCount: number }[]
  >([]);
  const [isEditing, setIsEditing] = useState(false);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const {
    isOpen: isNewProductOpen,
    onOpen: onNewProductOpen,
    onOpenChange: onNewProductChange,
  } = useDisclosure();

  // Fetch products and categories from database
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          getProducts({
            search: searchQuery,
            category: categoryFilter,
            status: statusFilter,
            page,
            limit: 20,
          }),
          getProductCategories(),
        ]);

        setProducts(productsResponse.products);
        setTotalPages(productsResponse.totalPages);
        setTotalCount(productsResponse.totalCount);
        setCategories(categoriesResponse);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page, searchQuery, categoryFilter, statusFilter]);

  const handleProductAction = async (
    product: Product,
    action: 'view' | 'edit' | 'delete' | 'toggle_status'
  ) => {
    if (action === 'view') {
      try {
        const productData = await getProductById(product.id);
        if (productData) {
          setSelectedProduct(productData);
          setIsEditing(false);
          onOpen();
        }
      } catch (error) {
        console.error('Error fetching product details:', error);
      }
    } else if (action === 'edit') {
      try {
        const productData = await getProductById(product.id);
        if (productData) {
          setSelectedProduct(productData);
          setIsEditing(true);
          onOpen();
        }
      } catch (error) {
        console.error('Error fetching product details:', error);
      }
    } else if (action === 'toggle_status') {
      try {
        const newStatus =
          product.status === ProductStatus.active
            ? ProductStatus.inactive
            : ProductStatus.active;
        await updateProductStatus(product.id, newStatus);
        // Refresh products list
        refreshProductsList();
      } catch (error) {
        console.error('Error updating product status:', error);
      }
    } else if (action === 'delete') {
      if (confirm('Are you sure you want to delete this product?')) {
        try {
          await deleteProduct(product.id);
          // Refresh products list
          refreshProductsList();
        } catch (error) {
          console.error('Error deleting product:', error);
        }
      }
    }
  };

  const refreshProductsList = async () => {
    try {
      const response = await getProducts({
        search: searchQuery,
        category: categoryFilter,
        status: statusFilter,
        page,
        limit: 20,
      });
      setProducts(response.products);
      setTotalPages(response.totalPages);
      setTotalCount(response.totalCount);
    } catch (error) {
      console.error('Error refreshing products:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'warning';
      case 'out_of_stock':
        return 'danger';
      default:
        return 'default';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'laptops':
        return 'primary';
      case 'smartphones':
        return 'secondary';
      case 'audio':
        return 'warning';
      default:
        return 'default';
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === 'all' || product.category === categoryFilter;
    const matchesStatus =
      statusFilter === 'all' || product.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleSaveProduct = async () => {
    if (!selectedProduct) return;

    try {
      await updateProduct({
        id: selectedProduct.id,
        name: selectedProduct.name,
        description: selectedProduct.description,
        price: selectedProduct.price,
        stock: selectedProduct.stock,
        categoryId: selectedProduct.categoryId || undefined,
        status: selectedProduct.status,
      });

      // Refresh products list
      refreshProductsList();
      onOpenChange();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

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
          Product Management
        </Text>
        <div className="flex gap-3">
          <div className="text-sm text-gray-600">
            Total Products: {totalCount}
          </div>
          <Button color="primary" onPress={onNewProductOpen}>
            Add Product
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardBody>
          <div className="flex gap-4 items-end">
            <Input
              label={t('searchProducts')}
              placeholder={t('searchProductsPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Select
              label={tCommon('category')}
              placeholder={t('filterByCategory')}
              selectedKeys={categoryFilter !== 'all' ? [categoryFilter] : []}
              onSelectionChange={(keys) =>
                setCategoryFilter((Array.from(keys)[0] as string) || 'all')
              }
              className="w-48"
            >
              <>
                <SelectItem key="all">{t('allCategories')}</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id}>{category.name}</SelectItem>
                ))}
              </>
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
              <SelectItem key="inactive">{t('inactive')}</SelectItem>
              <SelectItem key="out_of_stock">{t('outOfStock')}</SelectItem>
            </Select>
          </div>
        </CardBody>
      </Card>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <Text as="h3" className="text-lg font-semibold">
            {t('products')} ({filteredProducts.length.toString()})
          </Text>
        </CardHeader>
        <CardBody className="p-0">
          <Table aria-label="Products table">
            <TableHeader>
              <TableColumn>{t('product')}</TableColumn>
              <TableColumn>{t('category')}</TableColumn>
              <TableColumn>{t('price')}</TableColumn>
              <TableColumn>{t('stock')}</TableColumn>
              <TableColumn>{t('status')}</TableColumn>
              <TableColumn>{t('sales')}</TableColumn>
              <TableColumn>{t('actions')}</TableColumn>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Image
                        src={product.images[0] || '/placeholder-product.jpg'}
                        alt={product.name}
                        width={40}
                        height={40}
                        className="object-cover rounded"
                      />
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-gray-500 max-w-xs truncate">
                          {product.description}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Chip
                      color={getCategoryColor(product.category)}
                      variant="flat"
                      size="sm"
                    >
                      {product.category}
                    </Chip>
                  </TableCell>
                  <TableCell>${product.price.toFixed(2)}</TableCell>
                  <TableCell>
                    <span
                      className={
                        product.stock === 0 ? 'text-red-600 font-medium' : ''
                      }
                    >
                      {product.stock}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Chip
                      color={getStatusColor(product.status)}
                      variant="flat"
                      size="sm"
                    >
                      {product.status.replace('_', ' ')}
                    </Chip>
                  </TableCell>
                  <TableCell>{product.sales}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="light"
                        onPress={() => handleProductAction(product, 'view')}
                      >
                        {t('view')}
                      </Button>
                      <Button
                        size="sm"
                        variant="light"
                        onPress={() => handleProductAction(product, 'edit')}
                      >
                        {t('edit')}
                      </Button>
                      <Button
                        size="sm"
                        color={
                          product.status === 'active' ? 'warning' : 'success'
                        }
                        variant="light"
                        onPress={() =>
                          handleProductAction(product, 'toggle_status')
                        }
                      >
                        {product.status === 'active'
                          ? t('disable')
                          : t('enable')}
                      </Button>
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

      {/* Product Details/Edit Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="3xl">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>
                {isEditing ? t('editProduct') : t('productDetails')}
              </ModalHeader>
              <ModalBody>
                {selectedProduct && (
                  <div className="space-y-4">
                    {!isEditing ? (
                      // View Mode
                      <div className="space-y-4">
                        <div className="flex items-start gap-4">
                          <Image
                            src={
                              selectedProduct.images[0] ||
                              '/placeholder-product.jpg'
                            }
                            alt={selectedProduct.name}
                            width={120}
                            height={120}
                            className="object-cover rounded-lg"
                          />
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold">
                              {selectedProduct.name}
                            </h3>
                            <p className="text-gray-600 mt-2">
                              {selectedProduct.description}
                            </p>
                            <div className="flex gap-2 mt-3">
                              <Chip
                                color={getCategoryColor(
                                  selectedProduct.category
                                )}
                                variant="flat"
                              >
                                {selectedProduct.category}
                              </Chip>
                              <Chip
                                color={getStatusColor(selectedProduct.status)}
                                variant="flat"
                              >
                                {selectedProduct.status.replace('_', ' ')}
                              </Chip>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-medium text-gray-700">
                              {tCommon('price')}
                            </p>
                            <p className="text-lg font-semibold">
                              ${selectedProduct.price.toFixed(2)}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">
                              {t('stock')}
                            </p>
                            <p className="text-lg font-semibold">
                              {selectedProduct.stock}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">
                              {t('totalSales')}
                            </p>
                            <p className="text-lg font-semibold">
                              {selectedProduct.sales}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">
                              {t('created')}
                            </p>
                            <p className="text-gray-900">
                              {new Date(
                                selectedProduct.createdAt
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      // Edit Mode
                      <div className="space-y-4">
                        <Input
                          label={t('productName')}
                          value={selectedProduct.name}
                          onChange={(e) =>
                            setSelectedProduct((prev) =>
                              prev ? { ...prev, name: e.target.value } : prev
                            )
                          }
                        />
                        <Textarea
                          label={tCommon('description')}
                          value={selectedProduct.description}
                          onChange={(e) =>
                            setSelectedProduct((prev) =>
                              prev
                                ? { ...prev, description: e.target.value }
                                : prev
                            )
                          }
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <Input
                            type="number"
                            label={`${tCommon('price')} ($)`}
                            value={selectedProduct.price.toString()}
                            onChange={(e) =>
                              setSelectedProduct((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      price: parseFloat(e.target.value) || 0,
                                    }
                                  : prev
                              )
                            }
                          />
                          <Input
                            type="number"
                            label={t('stock')}
                            value={selectedProduct.stock.toString()}
                            onChange={(e) =>
                              setSelectedProduct((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      stock: parseInt(e.target.value) || 0,
                                    }
                                  : prev
                              )
                            }
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <Select
                            label={tCommon('category')}
                            selectedKeys={
                              selectedProduct.categoryId
                                ? [selectedProduct.categoryId]
                                : []
                            }
                            onSelectionChange={(keys) => {
                              const categoryId = Array.from(keys)[0] as string;
                              const category =
                                categories.find((c) => c.id === categoryId)
                                  ?.name || 'Uncategorized';
                              setSelectedProduct((prev) =>
                                prev ? { ...prev, categoryId, category } : prev
                              );
                            }}
                          >
                            {categories.map((category) => (
                              <SelectItem key={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </Select>
                          <Select
                            label={t('status')}
                            selectedKeys={[selectedProduct.status]}
                            onSelectionChange={(keys) => {
                              const status = Array.from(
                                keys
                              )[0] as ProductStatus;
                              setSelectedProduct((prev) =>
                                prev ? { ...prev, status } : prev
                              );
                            }}
                          >
                            <SelectItem key={ProductStatus.active}>
                              {t('active')}
                            </SelectItem>
                            <SelectItem key={ProductStatus.inactive}>
                              {t('inactive')}
                            </SelectItem>
                            <SelectItem key={ProductStatus.out_of_stock}>
                              {t('outOfStock')}
                            </SelectItem>
                            <SelectItem key={ProductStatus.discontinued}>
                              {t('discontinued')}
                            </SelectItem>
                          </Select>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </ModalBody>
              <ModalFooter>
                {isEditing ? (
                  <>
                    <Button variant="light" onPress={onClose}>
                      {tCommon('cancel')}
                    </Button>
                    <Button color="primary" onPress={handleSaveProduct}>
                      {t('saveChanges')}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="light" onPress={onClose}>
                      {tCommon('close')}
                    </Button>
                    <Button onPress={() => setIsEditing(true)}>
                      {t('editProduct')}
                    </Button>
                  </>
                )}
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* New Product Modal */}
      <Modal
        isOpen={isNewProductOpen}
        onOpenChange={onNewProductChange}
        size="2xl"
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>{t('addNewProduct')}</ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <Input
                    label={t('productName')}
                    placeholder={t('enterProductName')}
                  />
                  <Textarea
                    label={tCommon('description')}
                    placeholder={t('enterProductDescription')}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      type="number"
                      label={`${tCommon('price')} ($)`}
                      placeholder="0.00"
                    />
                    <Input type="number" label={t('stock')} placeholder="0" />
                  </div>
                  <Select
                    label={tCommon('category')}
                    placeholder={t('selectCategory')}
                  >
                    {categories.map((category) => (
                      <SelectItem key={category.id}>{category.name}</SelectItem>
                    ))}
                  </Select>
                </div>
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose}>
                  {tCommon('cancel')}
                </Button>
                <Button color="primary" onPress={onClose}>
                  {t('createProduct')}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
}
