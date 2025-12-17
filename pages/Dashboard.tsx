import React, { useState, useEffect, useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, PieChart, Pie, Cell
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, RefreshCcw, FileText, Calendar } from 'lucide-react';
import { Backend } from '../services/MockBackend';
import { DashboardMetrics, SalesDataPoint } from '../types';

const COLORS = ['#eb5202', '#333333', '#888888', '#f4f4f4'];

type RangeType = '24h' | '7d' | '30d' | '90d' | 'YTD' | 'ALL' | 'CUSTOM';

export const Dashboard: React.FC = () => {
  const [activeRange, setActiveRange] = useState<RangeType>('7d');
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [chartData, setChartData] = useState<SalesDataPoint[]>([]);

  // Use Backend formatter
  const formatCurrency = (val: number) => Backend.formatCurrency(val);
  const formatCompact = (val: number) => {
      // Simplified compact view since Backend handles locale mostly for currency string
      if(val >= 10000000) return `${(val/10000000).toFixed(1)}Cr`;
      if(val >= 100000) return `${(val/100000).toFixed(1)}L`;
      if(val >= 1000) return `${(val/1000).toFixed(1)}K`;
      return val.toString();
  };

  useEffect(() => {
    if (activeRange === 'CUSTOM') return;
    const end = new Date();
    const start = new Date();
    switch(activeRange) {
      case '24h': start.setDate(end.getDate() - 1); break;
      case '7d': start.setDate(end.getDate() - 7); break;
      case '30d': start.setDate(end.getDate() - 30); break;
      case '90d': start.setDate(end.getDate() - 90); break;
      case 'YTD': start.setMonth(0, 1); break;
      case 'ALL': start.setFullYear(end.getFullYear() - 1); start.setDate(start.getDate() - 1); break;
    }
    setStartDate(start);
    setEndDate(end);
  }, [activeRange]);

  const fetchData = () => {
    setIsLoading(true);
    setTimeout(() => {
      const data = Backend.getDashboardStats(startDate, endDate);
      setMetrics(data.metrics);
      setChartData(data.chartData);
      setIsLoading(false);
    }, 400); 
  };

  useEffect(() => {
    fetchData();
  }, [startDate, endDate]);

  const customerMixData = useMemo(() => {
    if (!chartData.length) return [];
    const newC = chartData.reduce((acc, curr) => acc + curr.newCustomers, 0);
    const retC = chartData.reduce((acc, curr) => acc + curr.returningCustomers, 0);
    return [{ name: 'Existing', value: retC }, { name: 'New', value: newC }];
  }, [chartData]);

  const formatDateForInput = (date: Date) => date.toISOString().split('T')[0];

  const handleCustomDateChange = (type: 'start' | 'end', value: string) => {
    setActiveRange('CUSTOM');
    const newDate = new Date(value);
    if (!isNaN(newDate.getTime())) {
      if (type === 'start') setStartDate(newDate);
      else setEndDate(newDate);
    }
  };

  if (!metrics) return <div className="p-8 text-center text-gray-500">Loading Dashboard Data...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 pb-2">
        <div>
          <h2 className="text-3xl font-light text-[#333]">Dashboard</h2>
          <p className="text-xs text-gray-500 mt-1 uppercase tracking-wide">Live Backend Data</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
            <div className="flex items-center gap-2 bg-white px-2 py-1 border border-gray-300 rounded-sm shadow-sm">
               <Calendar size={14} className="text-gray-500" />
               <div className="flex items-center gap-2 text-sm">
                 <input type="date" value={formatDateForInput(startDate)} onChange={(e) => handleCustomDateChange('start', e.target.value)} className="outline-none text-gray-600 w-32 cursor-pointer hover:text-[#eb5202]" />
                 <span className="text-gray-400">-</span>
                 <input type="date" value={formatDateForInput(endDate)} onChange={(e) => handleCustomDateChange('end', e.target.value)} className="outline-none text-gray-600 w-32 cursor-pointer hover:text-[#eb5202]" />
               </div>
            </div>

            <div className="flex gap-2 self-start sm:self-auto">
                <button onClick={fetchData} disabled={isLoading} className="flex items-center gap-2 bg-white border border-gray-300 text-gray-600 px-3 py-2 rounded-sm text-sm hover:border-[#eb5202] hover:text-[#eb5202] transition-colors shadow-sm disabled:opacity-50 h-[38px]">
                    <RefreshCcw size={14} className={isLoading ? "animate-spin" : ""} />
                </button>
                <div className="flex bg-white rounded-sm border border-gray-300 p-0.5 overflow-x-auto max-w-full">
                {(['24h', '7d', '30d', '90d', 'YTD', 'ALL'] as const).map((range) => (
                    <button key={range} onClick={() => setActiveRange(range)} className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap ${activeRange === range ? 'bg-[#eb5202] text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                        {range}
                    </button>
                ))}
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Revenue" value={formatCurrency(metrics.totalRevenue)} change="Live" trend="up" footer="Net Sales" />
        <KPICard title="Orders" value={metrics.totalOrders} change="Real-time" trend="up" footer={`Avg: ${formatCurrency(metrics.averageOrderValue)}`} />
        <KPICard title="New Customers" value={metrics.newCustomers} change="Dynamic" trend="down" footer={`${metrics.totalOrders > 0 ? ((metrics.newCustomers / metrics.totalOrders) * 100).toFixed(1) : 0}% of Orders`} />
        <KPICard title="Conversion" value={`${metrics.conversionRate}%`} change="Est." trend="up" footer="Visits to Order" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white border border-gray-200 shadow-sm rounded-sm p-5">
          <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
            <h3 className="text-lg font-medium text-[#333]">Revenue Trend</h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#eb5202" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#eb5202" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 11}} dy={10} minTickGap={30} tickFormatter={(str) => str.substring(5)} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#999', fontSize: 11}} tickFormatter={(value) => formatCompact(value)} />
                <Tooltip contentStyle={{ borderRadius: 0, border: '1px solid #ddd' }} formatter={(value: number) => [formatCurrency(value), 'Revenue']} />
                <Legend iconType="rect" />
                <Area type="monotone" dataKey="revenue" name="Total Revenue" stroke="#eb5202" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-gray-200 shadow-sm rounded-sm p-5 flex flex-col">
          <h3 className="text-lg font-medium text-[#333] mb-1">Customer Segmentation</h3>
          <div className="flex-1 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={customerMixData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value">
                  {customerMixData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ title, value, change, trend, footer }: any) => {
  const isPositive = trend === 'up';
  return (
    <div className="bg-white p-5 rounded-sm shadow-sm border border-gray-200 flex flex-col justify-between hover:shadow-md transition-shadow">
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">{title}</p>
        <div className="flex items-end gap-2 mt-1">
            <h3 className="text-2xl font-bold text-[#333]">{value}</h3>
        </div>
      </div>
      <div className="mt-4 flex justify-between items-end border-t border-gray-100 pt-2">
        <span className="text-xs text-gray-400">{footer}</span>
        <div className={`flex items-center gap-1 text-xs font-bold ${isPositive ? 'text-green-600' : 'text-gray-500'}`}>
            {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {change}
        </div>
      </div>
    </div>
  );
};