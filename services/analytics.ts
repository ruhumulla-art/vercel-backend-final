import { Order, OrderStatus, SalesDataPoint, DashboardMetrics, User } from '../types';

// Helper for date ranges
const generateDatesBetween = (start: Date, end: Date) => {
  const dates = [];
  const current = new Date(start);
  const endDate = new Date(end);
  
  current.setHours(0,0,0,0);
  endDate.setHours(0,0,0,0);

  while (current <= endDate) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }
  return dates;
};

// Initial Random Data for first load only (consumed by Backend init)
export const MOCK_DB_ORDERS: Order[] = []; // Intentionally empty, Backend handles init

// 2. Analytics Service Logic - Now Pure Functions dependent on input
export const AnalyticsService = {
  getDashboardMetrics: (startDate: Date, endDate: Date, orders: Order[], users: User[]): { metrics: DashboardMetrics, chartData: SalesDataPoint[] } => {
    const start = new Date(startDate);
    start.setHours(0,0,0,0);
    const end = new Date(endDate);
    end.setHours(23,59,59,999);

    const rangeOrders = orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return orderDate >= start && orderDate <= end;
    });
    
    const dailyMap: Record<string, SalesDataPoint> = {};
    const dateKeys = generateDatesBetween(start, end);
    
    dateKeys.forEach(date => {
      dailyMap[date] = { date, revenue: 0, orders: 0, newCustomers: 0, returningCustomers: 0 };
    });

    rangeOrders.forEach(order => {
      const dateKey = order.createdAt.split('T')[0];
      if (dailyMap[dateKey] && order.status !== OrderStatus.CANCELLED) {
        dailyMap[dateKey].revenue += order.totalAmount;
        dailyMap[dateKey].orders += 1;

        const user = users.find(u => u.uid === order.customerId);
        if (user && user.stats.firstOrderDate && user.stats.firstOrderDate.startsWith(dateKey)) {
           dailyMap[dateKey].newCustomers += 1;
        } else {
           dailyMap[dateKey].returningCustomers += 1;
        }
      }
    });

    const chartData = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));
    const totalRevenue = rangeOrders.reduce((sum, o) => o.status !== OrderStatus.CANCELLED ? sum + o.totalAmount : sum, 0);
    const totalOrders = rangeOrders.filter(o => o.status !== OrderStatus.CANCELLED).length;
    const newCustomersInPeriod = users.filter(u => 
      u.stats.firstOrderDate && 
      new Date(u.stats.firstOrderDate) >= start && 
      new Date(u.stats.firstOrderDate) <= end
    ).length;

    return {
      metrics: {
        totalRevenue,
        totalOrders,
        averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
        newCustomers: newCustomersInPeriod,
        conversionRate: 2.4 // Placeholder as we don't track pure visits in this backend
      },
      chartData
    };
  }
};