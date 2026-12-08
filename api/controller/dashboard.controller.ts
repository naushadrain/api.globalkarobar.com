import Logger from '../../utils/logUtils';
import constants from '../constants';
import { User } from '../model/common/user.model';
import { OrderModel } from '../model/inventory/inventoryTransaction.model';
import { formatResponse } from '../utilities/formatRes';
import { Response } from 'express';
import moment from 'moment';


const calculateGrowth = (current: number, previous: number): string => {
  if (previous === 0) return current > 0 ? '100% increase' : 'No change';
  const rate = ((current - previous) / previous) * 100;
  return rate === 0
    ? 'No change'
    : rate > 0
    ? `${rate.toFixed(2)}% increase`
    : `${Math.abs(rate).toFixed(2)}% decrease`;
};

// Format financial insights by date
// const formatDailySum = (
//   items: any[],
//   dateKey: string,
//   amountKey: string
// ): { date: string; total: number; count: number }[] => {
//   return Object.entries(
//     items.reduce(
//       (acc: Record<string, { total: number; count: number }>, item) => {
//         const date = item[dateKey];
//         if (!acc[date]) acc[date] = { total: 0, count: 0 };
//         acc[date].total += item[amountKey] || 0;
//         acc[date].count += 1;
//         return acc;
//       },
//       {}
//     )
//   ).map(([date, { total, count }]) => ({ date, total, count }));
// };

// interface DailySummary {
//   date: string;
//   total: number;
//   count: number;
//   breakdown: {
//     [sampleType: string]: {
//       total: number;
//       count: number;
//     };
//   };
// }

// const formatDailySum1 = (
//   items: any[],
//   dateKey: string,
//   amountKey: string,
//   sampleTypeKey: string = 'test.sampleType'
// ): DailySummary[] => {
//   // First, group by date and sampleType
//   const dateGroups = items.reduce((acc: Record<string, DailySummary>, item) => {
//     const date = item[dateKey];
//     const sampleType = getNestedValue(item, sampleTypeKey) || 'UNKNOWN';
//     const amount = item[amountKey] || 0;

//     if (!acc[date]) {
//       acc[date] = {
//         date,
//         total: 0,
//         count: 0,
//         breakdown: {},
//       };
//     }

//     // Update date totals
//     acc[date].total += amount;
//     acc[date].count += 1;

//     // Update sampleType breakdown
//     if (!acc[date].breakdown[sampleType]) {
//       acc[date].breakdown[sampleType] = {
//         total: 0,
//         count: 0,
//       };
//     }

//     acc[date].breakdown[sampleType].total += amount;
//     acc[date].breakdown[sampleType].count += 1;

//     return acc;
//   }, {});

//   // Convert to array and sort by date
//   return Object.values(dateGroups).sort(
//     (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
//   );
// };

// Helper function to get nested object values
// const getNestedValue = (obj: any, path: string): any => {
//   return path
//     .split('.')
//     .reduce(
//       (acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined),
//       obj
//     );
// };

// const getCompleteMonthlyData = (results: any[], year: number) => {
//   const allMonths = [
//     { month: 1, monthName: 'January' },
//     { month: 2, monthName: 'February' },
//     { month: 3, monthName: 'March' },
//     { month: 4, monthName: 'April' },
//     { month: 5, monthName: 'May' },
//     { month: 6, monthName: 'June' },
//     { month: 7, monthName: 'July' },
//     { month: 8, monthName: 'August' },
//     { month: 9, monthName: 'September' },
//     { month: 10, monthName: 'October' },
//     { month: 11, monthName: 'November' },
//     { month: 12, monthName: 'December' },
//   ];

//   return allMonths.map((monthInfo) => {
//     const found = results.find((item) => item.month === monthInfo.month);
//     return (
//       found || {
//         month: monthInfo.month,
//         monthName: monthInfo.monthName,
//         year: year,
//         totalAppointments: 0,
//         totalAmount: 0,
//       }
//     );
//   });
// };

// const getCompleteDailyData = (results: any[], year: number, month: number) => {
//   const daysInMonth = moment({ year, month: month - 1 }).daysInMonth();
//   const allDays = [];

//   for (let day = 1; day <= daysInMonth; day++) {
//     allDays.push({
//       day,
//       date: moment({ year, month: month - 1, day }).format('YYYY-MM-DD'),
//       dayName: moment({ year, month: month - 1, day }).format('dddd'),
//     });
//   }

//   return allDays.map((dayInfo) => {
//     const found = results.find((item) => item.day === dayInfo.day);
//     return (
//       found || {
//         day: dayInfo.day,
//         date: dayInfo.date,
//         dayName: dayInfo.dayName,
//         year: year,
//         month: month,
//         totalCases: 0,
//         completedCases: 0,
//         pendingCases: 0,
//         uniquePatientsCount: 0,
//         completionRate: 0,
//         followUpCases: 0,
//         departmentCount: 0,
//         departments: [],
//       }
//     );
//   });
// };

const dashboardController = {
  getAll: async (req: any, res: Response) => {
    try {
      const { startDate, endDate, targetMonth, targetYear, ...rest } =req.query;
      const organization = req?.user?.organization;
      const query: any = {};
      Object.keys(rest).forEach((key) => {
        query[key] = rest[key];
      });
      if (organization) {
        query.organization = organization;
      }

      if (startDate && endDate) {
        query.date = {
          $gte: startDate,
          $lte: endDate,
        };
      }

      const now = moment();
      const sevenDaysAgo = moment().subtract(7, 'days');
      const fourteenDaysAgo = moment().subtract(14, 'days');
      const monthAgo = moment().subtract(30, 'days');

      // 1. USER SECTION
      const [totalUsers, usersByRoleArray] = await Promise.all([
        User.countDocuments(),
        User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      ]);

      const usersByRole = usersByRoleArray.reduce(
        (acc, { _id, count }) => ({ ...acc, [_id]: count }),
        { TOTAL: totalUsers }
      );

      const [recentWeekRetailerCount, previousWeekRetailerCount] =
        await Promise.all([
          User.countDocuments({
            ...query,
            role: constants.USERROLE.RETAILER,
            createdAt: { $gte: sevenDaysAgo.toDate(), $lt: now.toDate() },
          }),
          User.countDocuments({
            role: constants.USERROLE.RETAILER,
            createdAt: {
              $gte: fourteenDaysAgo.toDate(),
              $lt: sevenDaysAgo.toDate(),
            },
          }),
        ]);

      const [
        // order count analysis
        totalOrderCount,
        totalOrders,
        totalPendingOrderCount,
        totalCompletedOrderCount,
        totalCancelledOrderCount,
        
        // this week order count analysis
        thisWeekOrderCount,
        thisWeekOrders,
        thisWeekPendingOrderCount,
        thisWeekCompletedOrderCount,
        thisWeekCancelledOrderCount,

        // prevous week 
        previousWeekOrderCount,
        previousWeekPendingOrderCount,
        previousWeekCompletedOrderCount,
        previousWeekCancelledOrderCount,

        // this month order count analysis
        thisMonthOrderCount,
        thisMonthPendingOrderCount,
        thisMonthCompletedOrderCount,
        thisMonthCancelledOrderCount,
       

        // myorder count analysis 
        myOrderCount,
        myOrders,
        myOrderPendingOrderCount,
        myOrderCompletedOrderCount,
        myOrderCancelledOrderCount,

      ] = await Promise.all([
        // total count 
       OrderModel.countDocuments(),
       OrderModel.find({
           paymentStatus: "PAID",
           ...query,
        }),
      //  pending count 
       OrderModel.countDocuments({
          ...query,
          deliveryStatus: 'PENDING',
        }),
        // completed count 
       OrderModel.countDocuments({
          ...query,
          deliveryStatus: 'COMPLETED',
        }),
        // cancelled count 
       OrderModel.countDocuments({
          ...query,
          deliveryStatus: 'CANCELLED',
        }),
      //  this week total count 
       OrderModel.countDocuments({
            ...query,
            createdAt: { $gte: sevenDaysAgo.toDate(), $lt: now.toDate() },
          }),
          // this week order
       OrderModel.find({
           paymentStatus: "PAID",
           ...query,
        }),
        // this week pending count 
       OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'PENDING',
            createdAt: { $gte: sevenDaysAgo.toDate(), $lt: now.toDate() },
          }),
        // this week completed count
       OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'COMPLETED',
            createdAt: { $gte: sevenDaysAgo.toDate(), $lt: now.toDate() },
          }),
        // this week cancelled count
       OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'CANCELLED',
            createdAt: { $gte: sevenDaysAgo.toDate(), $lt: now.toDate() },
          }),

      // prevoious week total count 
       OrderModel.countDocuments({
            ...query,
            createdAt: { $gte: fourteenDaysAgo.toDate(), $lt: sevenDaysAgo.toDate() },
          }),
        // previous week pending count
       OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'PENDING',
            createdAt: { $gte: fourteenDaysAgo.toDate(), $lt: sevenDaysAgo.toDate() },
          }),
        // previous week completed count
       OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'COMPLETED',
            createdAt: { $gte: fourteenDaysAgo.toDate(), $lt: sevenDaysAgo.toDate() },
          }),
        // previous week cancelled count
       OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'CANCELLED',
            createdAt: { $gte: fourteenDaysAgo.toDate(), $lt: sevenDaysAgo.toDate() },
          }),

        // this month total count
       OrderModel.countDocuments({
            ...query,
            createdAt: { $gte: monthAgo.toDate(), $lt: now.toDate() },
          }),
          // this month pending count
       OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'PENDING',
            createdAt: { $gte: monthAgo.toDate(), $lt: now.toDate() },
          }),
          // this month completed count
       OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'COMPLETED',
            createdAt: { $gte: monthAgo.toDate(), $lt: now.toDate() },
          }),
          // this month cancelled count
       OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'CANCELLED',
            createdAt: { $gte: monthAgo.toDate(), $lt: now.toDate() },
          }),
        // my total order count
        OrderModel.countDocuments({
            ...query,
          }),
        OrderModel.find({
            ...query,
          }),
        // my pending order count
        OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'PENDING',
          }),
        // my completed order count
        OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'COMPLETED'
          }),
        // my cancelled order count
        OrderModel.countDocuments({
            ...query,
            deliveryStatus: 'CANCELLED'
          }),
      ]);

      const totalOrderComparison = calculateGrowth(
        thisWeekOrderCount,
        previousWeekOrderCount
      );
      const totalPendingComparison = calculateGrowth(
        thisWeekPendingOrderCount,
        previousWeekPendingOrderCount
      );
      const totalCompletedOrderComparison = calculateGrowth(
        thisWeekCompletedOrderCount,
        previousWeekCompletedOrderCount
      );
      const cancelledOrderComparison = calculateGrowth(
        thisWeekCancelledOrderCount,
        previousWeekCancelledOrderCount
      );

      const retailerComparison = calculateGrowth(
        recentWeekRetailerCount,
        previousWeekRetailerCount
      );

      const response = {
        users: {
          usersByRole,
          recentWeekRetailerCount,
          previousWeekRetailerCount,
          retailerComparison,
        },
        orders: {
        totalOrderCount,
        totalRevenue: totalOrders.reduce((sum: number, order: any) => sum + (order.totalAmount || 0), 0),
        totalPendingOrderCount,
        totalCompletedOrderCount,
        totalCancelledOrderCount,

        // this week order count analysis
        thisWeekOrderCount,
        thisWeekRevenue: thisWeekOrders.reduce((sum: number, order: any) => sum + (order.totalAmount || 0), 0),
        thisWeekPendingOrderCount,
        thisWeekCompletedOrderCount,
        thisWeekCancelledOrderCount,

        // prevous week 
        previousWeekOrderCount,
        previousWeekPendingOrderCount,
        previousWeekCompletedOrderCount,
        previousWeekCancelledOrderCount,

        // order count comparison
        totalOrderComparison,
        totalPendingComparison,
        totalCompletedOrderComparison,
        cancelledOrderComparison,

        // this month order count analysis
        thisMonthOrderCount,
        thisMonthPendingOrderCount,
        thisMonthCompletedOrderCount,
        thisMonthCancelledOrderCount,
       

        // myorder count analysis 
        myOrderCount,
        myrevenue: myOrders.reduce((sum: number, order: any) => sum + (order.totalAmount || 0), 0),
        myOrderPendingOrderCount,
        myOrderCompletedOrderCount,
        myOrderCancelledOrderCount,
        },
      };

      return formatResponse(
        res,
        200,
        true,
        'Dashboard Information fetched',
        response
      );
    } catch (error) {
      Logger.error('Dashboard Information fetch error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to fetch Dashboard Information',
        error
      );
    }
  },
};

export {
  dashboardController,
};
