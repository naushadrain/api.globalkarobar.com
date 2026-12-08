// import Logger from "../../../utils/logUtils";
// import constants from "../../constants";
// import { MasterInvoice } from "../../model/invoice/masterInvoice.model";
// import { AppointmentModel } from "../../model/management/appointment.model";
// import { LabModel } from "../../model/laboratory/laboratoryTest.model";
// import {  BedAssignModel } from "../../model/management/ward.model";
// import {SalaryModel} from "../../model/hrm/hrm.model"
// import { formatResponse } from "../../utilities/formatRes";
// import { Response } from "express";
// import { User } from "../../model/peoples/peoples.model";

// const formatDailySum = (
//   items: any[],
//   dateKey: string,
//   amountKey: string
// ): { date: string; total: number; count: number }[] => {
//   return Object.entries(
//     items.reduce((acc: Record<string, { total: number; count: number }>, item) => {
//       const date = item[dateKey];
//       if (!acc[date]) acc[date] = { total: 0, count: 0 };
//       acc[date].total += item[amountKey] || 0;
//       acc[date].count += 1;
//       return acc;
//     }, {})
//   ).map(([date, { total, count }]) => ({ date, total, count }));
// };
// const mostSoldProductByCategory = (
//   items: any[],
//   categoryKey: string = 'productCategory',
//   quantityKey: string = 'quantity'
// ): { category: string; totalQuantity: number; count: number }[] => {
//   const grouped = items.reduce((acc: Record<string, { totalQuantity: number; count: number }>, item) => {
//     const category = item.product?.[categoryKey];
//     if (!category) return acc;

//     if (!acc[category]) {
//       acc[category] = { totalQuantity: 0, count: 0 };
//     }

//     acc[category].totalQuantity += item[quantityKey] || 0;
//     acc[category].count += 1;

//     return acc;
//   }, {});

//   return Object.entries(grouped).map(([category, { totalQuantity, count }]) => ({
//     category,
//     totalQuantity,
//     count,
//   }));
// };
// const analyticsController = {
//   getAll: async (req: any, res: Response) => {
//     try {
//         const {
//       limit = "20",
//       page = "1",
//       startDate,
//       role,
//       endDate,
//       targetMonth,
//       targetYear,
//       search,
//       ...rest
//     } = req.query;

//     const query: any = {};
//     Object.keys(rest).forEach((key) => {
//       query[key] = rest[key];
//     });

//     if (startDate && endDate) {
//       query.date = {
//         $gte: startDate,
//         $lte: endDate,
//       };
//     }

//     const userQuery: any = {};
//     Object.keys(rest).forEach((key) => {
//       userQuery[key] = rest[key];
//     });

//     if (startDate && endDate) {
//        const start = new Date(startDate);
//         start.setHours(0, 0, 0, 0); // Start of the day

//         const end = new Date(endDate);
//         end.setHours(23, 59, 59, 999); // End of the day

//         userQuery.updatedAt = {
//           $gte: start,
//           $lte: end,
//         };
//     }

//       const [
//         totalPatient, 
//         patientByDepartment,
//         appointmentCount,
//         appointments,
//         allInvoicesCount,
//         allInvoiceTransactions,
//         paidInvoiceCount,
//         paidInvoiceTransactions,
//         pendingInvoiceCount,
//         pendingInvoiceTransactions,
//         totalBedAssigned,
//         bedAssignments,
//         bedAssignedPaidCount,
//         bedAssignedPaidTransactions,
//         bedAssignedPendingCount,
//         bedAssignedPendingTransactions,
//         totalPharmacyInvoiceCount,
//         pharmacyInvoiceTransactions,
//         labInvoiceCount,  
//         labInvoiceTransactions,
//         medicalSuppliesInvoiceCount,
//         medicalSuppliesInvoiceTransactions,
//         salaryInvoiceCount,
//         salaryInvoiceTransactions,

//         // bedAssignments,
//       ] = await Promise.all([
//         User.countDocuments({
//           ...userQuery,
//           role: 'PATIENT',
//         }),
//        User.aggregate([
//           {
//             $match: {
//               ...userQuery,
//               role: 'PATIENT',
//             },
//           },
//           {
//             $group: {
//               _id: '$commonInfo.ipdOpd',
//               count: { $sum: 1 },
//             },
//           },
//         ]),
//         // Appointment section 
//         AppointmentModel.countDocuments({
//            ...query,
//         }),
//         AppointmentModel.find({
//            ...query,
//         }).populate('user', 'email commonInfo patientInfo '),
//         // Invoice section
//         MasterInvoice.countDocuments({
//            ...query,
//         }),
//         MasterInvoice.find({
//            ...query,
//         }),
//         MasterInvoice.countDocuments({
//           paymentStatus:"PAID",
//            ...query,
//         }),
//         MasterInvoice.find({
//            paymentStatus:"PAID",
//            ...query,
//         }),
//         MasterInvoice.countDocuments({
//            paymentStatus:"PENDING",
//            ...query,
//         }),
//         MasterInvoice.find({
//            paymentStatus:"PENDING",
//            ...query,
//         }),
//         //  bed assign 
//         BedAssignModel.countDocuments({
//            ...query,
//         }),
//         BedAssignModel.find({
//            ...query,
//         }),
//         BedAssignModel.countDocuments({
//           paymentStatus:"PAID",
//            ...query,
//         }),
//         BedAssignModel.find({
//           paymentStatus:"PAID",
//            ...query,
//         }),
//         BedAssignModel.countDocuments({
//           paymentStatus:"PENDING",
//            ...query,
//         }),
//         BedAssignModel.find({
//           paymentStatus:"PENDING",
//            ...query,
//         }),
//         //pharmacy section
//         MasterInvoice.countDocuments({
//            inventoryFor: "PHARMACY",
//            category: "SALE",
//             paymentStatus:"PAID",
//            ...query,
//         }),
//         MasterInvoice.find({
//            inventoryFor: "PHARMACY",
//            category: "SALE",
//             paymentStatus:"PAID",
//            ...query,
//         }).populate("productList.pProduct"),
//         // laboratoy section
//         LabModel.countDocuments({
//            paymentStatus:"PAID",
           
//            ...query,
//         }),
//         LabModel.find({
//            paymentStatus:"PAID",
//            ...query,
//         }),
//         // medical supplies section
//         MasterInvoice.countDocuments({
//            inventoryFor: "PHARMACY",
//            category: "PURCHASE",
//            paymentStatus:"PAID",
//            ...query,
//         }),
//         MasterInvoice.find({
//            inventoryFor: "PHARMACY",
//            category: "PURCHASE",
//            paymentStatus:"PAID",
//            ...query,
//         }),
//         SalaryModel.countDocuments({
//            paymentStatus:"PAID",
//            ...query,
//         }),
//         SalaryModel.find({
//            paymentStatus:"PAID",
//            ...query,
//         }),
//       ]);

//       const flattenedProducts = pharmacyInvoiceTransactions.flatMap(entry =>
//         entry.productList.map(product => ({
//           product: product.pProduct, 
//           quantity: product.quantity || 0,
//         }))
//       );

//       let mostSellingProduct = flattenedProducts;

//       if (flattenedProducts.length > 1) {
//         const grouped = new Map<string, { product: any; quantity: number }>();

//         for (const item of flattenedProducts) {
//           const productId = item.product?._id?.toString();
//           if (!productId) continue;

//           if (!grouped.has(productId)) {
//             grouped.set(productId, {
//               product: item.product,
//               quantity: 0,
//             });
//           }

//           const group = grouped.get(productId)!;
//           group.quantity += item.quantity;
//         }

//         mostSellingProduct = Array.from(grouped.values()).sort((a, b) => b.quantity - a.quantity);
//       }




//       const response = {
//         coreServices:{
//           patient:{
//             totalPatient,
//             patientByDepartment,
//           },
//           opdConsultation:{
//             appointmentCount,
//             appointments,
//             appointmentByDate: formatDailySum(appointments, "date", "payableAmount"),
//             totalAmount: appointments.reduce((sum, item) => sum + (item.payableAmount || 0), 0),
//           },
//           invoices:{
//             // total invoices
//             allInvoicesCount,
//             allInvoiceTransactions,
//             allInvoiceTransactionsByDate: formatDailySum(allInvoiceTransactions, "date", "paidAmount"),
//             allInvoiceTotal: allInvoiceTransactions.reduce((sum, item) => sum + (item.payableAmount || 0), 0),
//             // paid invoice 
//             paidInvoiceCount,
//             paidInvoiceTransactions,
//             paidInvoiceTransactionsByDate: formatDailySum(paidInvoiceTransactions, "date", "paidAmount"),
//             paidInvoiceTotal: paidInvoiceTransactions.reduce((sum, item) => sum + (item.paidAmount || 0), 0),
//             // pending invoice 
//             pendingInvoiceCount,
//             pendingInvoiceTransactions,
//             pendingInvoiceTransactionsByDate: formatDailySum(pendingInvoiceTransactions, "date", "payableAmount"),
//             pendingInvoiceTotal: pendingInvoiceTransactions.reduce((sum, item) => sum + (item.payableAmount || 0), 0),
//           },
//           IPDAdmission: {
//             totalBedAssigned,
//             bedAssignments,
//             bedAssignmentsByAdmissionDate: formatDailySum(bedAssignments, "admissionDate", "payableAmount"),
//             totalCharges: bedAssignments.reduce((sum, item) => sum + (item.payableAmount || 0), 0),
//             bedAssignedPaidCount,
//             bedAssignedPaidTransactions,
//             bedAssignedPaidTransactionsByAdmissionDate: formatDailySum(bedAssignedPaidTransactions, "admissionDate", "payableAmount"),
//             bedAssignedPaidTotal: bedAssignedPaidTransactions.reduce((sum, item) => sum + (item.payableAmount || 0), 0),
//             bedAssignedPendingCount,
//             bedAssignedPendingTransactions,
//             bedAssignedPendingTransactionsByAdmissionDate: formatDailySum(bedAssignedPendingTransactions, "admissionDate", "payableAmount"),
//             bedAssignedPendingTotal: bedAssignedPendingTransactions.reduce((sum, item) => sum + (item.payableAmount || 0), 0),
//           },
//           pharmacy: {
//             totalPharmacyInvoiceCount,
//             pharmacyInvoiceTransactions,
//             mostSellingProduct,
//             productSoldByGroup: mostSoldProductByCategory(mostSellingProduct, "productCategory", "quantity"),
//             pharmacyInvoicesByDate: formatDailySum(pharmacyInvoiceTransactions, "date", "payableAmount"),
//             totalPharmacyInvoice: pharmacyInvoiceTransactions.reduce((sum, item) => sum + (item.payableAmount || 0), 0),
//           },
//           laboratory: {
//             labInvoiceCount,
//             labInvoiceTransactions,
//             labInvoiceTransactionsByDate: formatDailySum(labInvoiceTransactions, "date", "payableAmount"),
//             totalLaboratoryInvoice: labInvoiceTransactions.reduce((sum, item) => sum + (item.payableAmount || 0), 0),
//           }
//         },
//         operatingCost:{
//           medicalSupplies: {
//             medicalSuppliesInvoiceCount,
//             medicalSuppliesInvoiceTransactions,
//             medicalSuppliesTransactionsByDate: formatDailySum(medicalSuppliesInvoiceTransactions, "date", "payableAmount"),
//             totalMedicalSuppliesInvoice: medicalSuppliesInvoiceTransactions.reduce((sum, item) => sum + (item.payableAmount || 0), 0),
//           },
//           staffSalary: {
//             salaryInvoiceCount,
//             salaryInvoiceTransactions,
//             salaryInvoiceByDate: formatDailySum(salaryInvoiceTransactions, "date", "dispatchedSalary"),
//             salaryInvoiceInvoiceTotal: salaryInvoiceTransactions.reduce((sum, item) => sum + (item.dispatchedSalary || 0), 0),
//           },
//         }
//       };

//       return formatResponse(res, 200, true, "Analytics Information fetched", response);
//     } catch (error) {
//       Logger.error("Analytics Information fetch error:", error);
//       return formatResponse(res, 500, false, "Failed to fetch Analytics Information", error);
//     }
//   },
// };

// export { analyticsController };
