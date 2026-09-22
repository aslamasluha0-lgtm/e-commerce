import { useQuery } from '@tanstack/react-query'
import { Package, Users, ShoppingBag, IndianRupee } from 'lucide-react'

import { useAdminAuth } from '@/hooks/useAdminAuth'
import { productService } from '@/services/productService'
import { userService } from '@/services/userService'
import { orderService } from '@/services/orderService'
import StatCard from '@/components/admin/StatCard'
import AdminLoading from '@/components/admin/AdminLoading'
import AdminError from '@/components/admin/AdminError'
import OrdersChart from '@/components/admin/OrdersChart'
import OrderStatusChart from '@/components/admin/OrderStatusChart'
import { getOrderStatus } from '@/utils/orderDisplay'

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]


const UNSUCCESSFUL_STATUSES = new Set(['cancelled', 'failed', 'refunded'])


const createOrderChartData = (orders) => {
  const byMonth = new Map()

  for (const order of orders) {
    const date = order.createdAt || order.date
    if (!date) continue

    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) continue

    const key = `${parsed.getFullYear()}-${parsed.getMonth()}`

    let entry = byMonth.get(key)
    if (!entry) {
      entry = {
        key,
        label: `${MONTH_NAMES[parsed.getMonth()]} ${String(parsed.getFullYear()).slice(2)}`,
        orders: 0,
        revenue: 0,
      }
      byMonth.set(key, entry)
    }

    entry.orders += 1

    if (!UNSUCCESSFUL_STATUSES.has(getOrderStatus(order))) {
      entry.revenue += Number(order.total || 0)
    }
  }

  return [...byMonth.values()]
    .sort((a, b) => a.key.localeCompare(b.key))
    .map(({ label, orders, revenue }) => ({ month: label, orders, revenue }))
}

const AdminDashboard = () => {
  const { adminUser } = useAdminAuth()

  const {
    data: productData,
    isPending: productsLoading,
    isError: productsError,
    refetch: refetchProducts,
  } = useQuery({
    queryKey: ['admin-products', 'all'],
    queryFn: () => productService.getAll(),
  })

  const {
    data: userData,
    isPending: usersLoading,
    isError: usersError,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ['admin-users'],
    queryFn: userService.getAll,
  })

  const {
    data: orders = [],
    isPending: ordersLoading,
    isError: ordersError,
    refetch: refetchOrders,
  } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: orderService.getAll,
  })

  const products = productData?.items ?? []
  const users = userData?.items ?? []

  const isLoading = productsLoading || usersLoading || ordersLoading
  const hasError = productsError || usersError || ordersError

  const handleRetry = () => {
    refetchProducts()
    refetchUsers()
    refetchOrders()
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <AdminLoading message="Loading Dashboard..." />
      </div>
    )
  }

  if (hasError) {
    return (
      <div className="p-6">
        <AdminError
          message="Unable to load dashboard data."
          onRetry={handleRetry}
        />
      </div>
    )
  }

  const totalProducts = productData?.totalCount ?? products.length
  const totalUsers = userData?.totalCount ?? users.length
  const totalOrders = orders.length

  const totalRevenue = orders.reduce((total, order) => {
    return total + Number(order.total || 0)
  }, 0)

  const pendingCount = orders.filter(
    (order) => getOrderStatus(order) === 'pending'
  ).length

  const processingCount = orders.filter(
    (order) => getOrderStatus(order) === 'processing'
  ).length

  const shippedCount = orders.filter(
    (order) => getOrderStatus(order) === 'shipped'
  ).length

  const deliveredCount = orders.filter(
    (order) => getOrderStatus(order) === 'delivered'
  ).length

  const cancelledCount = orders.filter(
    (order) => getOrderStatus(order) === 'cancelled'
  ).length

  const orderChartData = createOrderChartData(orders)

  const orderStatusChartData = [
    { name: 'Pending', value: pendingCount },
    { name: 'Processing', value: processingCount },
    { name: 'Shipped', value: shippedCount },
    { name: 'Delivered', value: deliveredCount },
    { name: 'Cancelled', value: cancelledCount },
  ]

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-surface-900 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-surface-500 dark:text-surface-400">
          Welcome back,{' '}
          <span className="font-medium text-surface-700 dark:text-surface-200">
            {adminUser?.name || 'Admin'}
          </span>
          . Here&apos;s how your DevTech store is performing.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="Total Products"
          value={totalProducts}
          description="Products in catalog"
          icon={Package}
        />

        <StatCard
          title="Total Users"
          value={totalUsers}
          description="Registered users"
          icon={Users}
        />

        <StatCard
          title="Total Orders"
          value={totalOrders}
          description="Orders placed"
          icon={ShoppingBag}
        />

        <StatCard
          title="Total Revenue"
          value={`₹${totalRevenue.toLocaleString('en-IN')}`}
          description="Based on order totals"
          icon={IndianRupee}
        />
      </div>

      <div className="mt-6">
        <OrdersChart data={orderChartData} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OrderStatusChart data={orderStatusChartData} total={totalOrders} />
      </div>
    </div>
  )
}

export default AdminDashboard