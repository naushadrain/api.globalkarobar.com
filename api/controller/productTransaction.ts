import Logger from '../../utils/logUtils';
import { ProductTransaction, CartModel, OrderModel } from '../model/inventory/inventoryTransaction.model';
import { ReviewModel } from '../model/inventory/product.model';
import { formatResponse } from '../utilities/formatRes';
import { Response } from 'express';
import mongoose from "mongoose";
import { getNextSequence } from "../utilities/batchCreater";

import {
  IMainInvoiceController,
  ICart,
  IOrderStatus
} from '../types/inventory/transaction.types';
import { createFinancialTransaction } from './financial.controller';
import { IFinancialTransaction } from '../types/financial/financial.types';
import { createNotification } from './notification.controller';

import {
  updateInventory,
  createInventory,
} from './inventory.controller';
import { CounterModel } from "../model/common/batchNo.model";

import constants from '../constants';
import { ProductModel } from '../model/inventory/product.model';
import { setCache, getCache, deleteCache, deleteCacheByPattern } from "../utilities/redisHelper";
import { CouponList, CouponModel } from '../model/inventory/coupon.model';
import { uploadBase64Image } from '../utilities/rustfsHandler';
const CACHE_TTL = 3600; // 1 hour cache


const today = new Date().toISOString().split("T")[0];
interface RemoveFromCartPayload {
  cartId: string;
  productIds?: string[];
  cartItemIds?: string[];
}

 const createOrder = async (
  orderData: IOrderStatus,
  userId?: any
) => {
    const result = await ProductModel.findById(orderData.product)

    const notificationData: any = {
                    user: orderData?.user,
                    key1:result?.productName,
                    date:today,
                    type: constants.NotificationType.ORDERPLACED
                };
   await createNotification(notificationData, userId);

  return await OrderModel.create({
    ...orderData,
    createdBy: userId,
  });
};

const removeItemsFromCart = async ({
  cartId,
  productIds = [],
  cartItemIds = []
}: RemoveFromCartPayload) => {

  if (!productIds.length && !cartItemIds.length) {
    throw new Error("Product IDs or Cart Item IDs are required");
  }

  const pullQuery: any = {};

  // Remove by product ObjectId
  if (productIds.length) {
    pullQuery.product = { $in: productIds };
  }

  // Remove by cart item _id
  if (cartItemIds.length) {
    pullQuery._id = { $in: cartItemIds };
  }

  const updatedCart = await CartModel.findByIdAndUpdate(
    cartId,
    {
      $pull: {
        productList: pullQuery
      }
    },
    { new: true }
  );

  return updatedCart;
};


const createInventoryByType = async (
  productList: any[],
  requestData: IMainInvoiceController,
  userId: string,
  organization: any
) => {
  const submissionPromises = productList.map(async (prod) => {
    const data: any = {
      date: requestData.date,
      type: requestData.type,
      purchasedBy: userId,
      batchNo:prod?.batchNo,
      packageNo:prod?.packageNo,
      manufacturedDate: prod.manufacturedDate,
      expiryDate: prod.expiryDate,
      purchaseRate: prod?.purchaseRate,
      mrpRate: prod?.mrpRate,
      totalStock: prod?.quantity,
      availableStock: prod?.quantity,
      invoiceNo: requestData.invoiceNo,
      product: prod?.product,
      quantity: prod.quantity || 1,
      createdBy: userId,
      updatedBy: userId,
    };
    const response = await createInventory(data, organization, userId);
    return response;
  });

  const results = await Promise.all(submissionPromises);
  return results;
};
const updateInventoryProducts = async (
  productList: any[],
  requestData: IMainInvoiceController,
  userId: string
) => {

  const updatePromises = productList
    .map((prod) => {
      const inventoryId = prod.batch;
      if (!inventoryId) {
        Logger.warn(`Missing batch ID (${inventoryId}) for product:`, prod);
        return null;
      }
      const updateData: any = {
        category: requestData?.category,
        purchaseRate: prod.purchaseRate,
        mrpRate: prod.mrpRate,
        availableStock: prod.quantity,
      };

      return updateInventory(inventoryId, updateData, userId);
    })
    .filter(Boolean);

  await Promise.all(updatePromises);
};



const createMasterInvoice = async (
  data: IMainInvoiceController,
  userId: any,
  organization: any
) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      productList = [],
      tax = 13,
      discount = 0,
      isVatApplied,
      ...requestData
    } = data;

      const nextSeq = await getNextSequence("transaction");
      const newNumber = nextSeq.toString().padStart(3, "0");
      const transactionNo = `${"TRN"}${newNumber}`;

    const productIds = productList.map(p => p.product);

    const products = await ProductModel.find({
      _id: { $in: productIds },
      isDeleted: false,
      isActive: true
    })
      .select("_id organization stockCount totalSold")
      .session(session);

    const productMap = new Map(
      products.map(p => [String(p._id), p])
    );

    for (const item of productList) {
      const product = productMap.get(String(item.product));

      if (!product) {
        throw new Error("Product not found");
      }

      if (
        ['SALE', 'PURCHASERETURN'].includes(requestData?.category) &&
        (product.stockCount ?? 0) < (item.quantity ?? 0)
      ) {
        throw new Error(
          `Insufficient stock for product ${product._id}`
        );
      }
    }

    const updatedProductList = productList.map(product => {
      const productTotal = product.totalAmount || 0;
      const productDiscount = product.discount ?? 0;
      const productTax = product.tax ?? 0;

      const discounted = productTotal * (1 - productDiscount / 100);
      const payable = discounted * (1 + productTax / 100);

      return {
        ...product,
        payableAmount: Number(payable.toFixed(2))
      };
    });

    const isSaleCategory = ['SALE', 'PURCHASERETURN'].includes(
      requestData?.category
    );

    if (isSaleCategory && requestData?.paymentStatus === "PAID") {
      const bulkOps = productList.map(item => ({
        updateOne: {
          filter: {
            _id: item.product,
            stockCount: { $gte: item.quantity }
          },
          update: {
            $inc: {
              stockCount: -(item.quantity ?? 0),
              totalSold: item.quantity
            }
          }
        }
      }));

      await ProductModel.bulkWrite(bulkOps, { session });
    }


    await deleteCacheByPattern("products*");
    const couponDetails = await CouponModel.findOne({code:requestData.coupon})
    let couponListDetails = null;
    let isValidCoupon = false;
    let couponDiscount = 0;

      if (couponDetails) {
            couponListDetails = await CouponList.findOne({
              user: userId,
              coupon: couponDetails._id,
              isActive: true,
            });

            if (
              couponListDetails &&
              (couponListDetails?.usagesCount || 0) < (couponListDetails.maxUsage || 0)
            ) {
              isValidCoupon = true;
              couponDiscount = couponDetails.discountValue || 0;
            }
          }

    let finalImageUrl: string | null = null;

    if (requestData?.transactionImage?.trim()) {
      const { url } = await uploadBase64Image(requestData.transactionImage);
      finalImageUrl = url;
    }

// Resolve all async operations properly
const orders = await Promise.all(
  productList.map(async (product) => {
    const quantity = product.quantity || 0;
    const baseAmount = product.mrpRate * quantity;

    const productDiscount = product.discount || 0;

    // Coupon discount (amount)
    const couponDiscountAmount = isValidCoupon
      ? (baseAmount * couponDiscount) / 100
      : 0;

    const finalAmount =
      baseAmount - productDiscount - couponDiscountAmount;

    return {
      isCouponApplied: requestData?.isCouponApplied,
      coupon: requestData?.coupon,
      product: product.product,
      user: userId,
      date: requestData?.date,

      mrpRate: product.mrpRate,
      color: product.color,
      quantity,
      discount: productDiscount + couponDiscountAmount, // ✅ FIXED
      size: product.size,
      tax: product.tax,

      orderID: transactionNo,
      transactionImage: finalImageUrl,

      paymentMethod: requestData?.paymentMethod,
      totalAmount: finalAmount,

      organization: productMap.get(String(product.product))?.organization,

      createdBy: userId,
    };
  })
);

// Insert properly
await OrderModel.insertMany(orders, { session });

    const totalAmount = updatedProductList.reduce(
      (sum, prod) => sum + (prod.payableAmount || 0),
      0
    );

    const balanceAfterDiscount =
      totalAmount * (1 - Number(discount) / 100);

  const payableAmount = Number(
                (
                  isVatApplied === true
                    ? balanceAfterDiscount * (1 + Number(tax) / 100)
                    : balanceAfterDiscount
                ).toFixed(2)
              );

    const counter = await CounterModel.findOneAndUpdate(
      { name: "TRANS" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true, session }
    );

    const predefinedBillNo = `TRANS${String(counter.seq).padStart(7, "0")}`;

    const matchedCoupon = await CouponModel.findOne({minimumPurchase:{$gte:payableAmount}, isActive:true}).session(session);

    const result = await ProductTransaction.create(
      [{
        ...requestData,
        transactionNo,
        productList: updatedProductList,
        predefinedBillNo,
        totalAmount,
        tax,
        isVatApplied,
        discount,
        payableAmount,
        createdBy: userId,
      }],
      { session }
    );

    if (matchedCoupon) {
      await CouponList.create({
        coupon: matchedCoupon._id,
        user: userId,
        txdId: transactionNo,
        date: requestData.date,
        maxUsage: matchedCoupon.maxUsage,
        isActive: false,
      })
    }
   
   
    await session.commitTransaction();
    session.endSession();

    return result[0];

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

// const createMasterInvoice = async (
//   data: IMainInvoiceController,
//   userId: any,
//   organization: any
// ) => {
//   const {
//     productList = [],
//     tax = 13,
//     discount = 0,
//     isVatApplied,
//     ...requestData
//   } = data;

//   const updatedProductList = productList.map((product) => {
//   const productTotal = product.totalAmount || 0;
//   const productDiscount = product.discount ?? 0;
//   const productTax = product.tax ?? 0;

//   const discounted = productTotal * (1 - productDiscount / 100);
//   const payable = discounted * (1 + productTax / 100);
//     return {
//       ...product,
//       payableAmount: parseFloat(payable.toFixed(2)),
//     };
//   });

// const productIds = productList.map(p => p.product);

// const products = await ProductModel.find({
//   _id: { $in: productIds }
// }).select("_id organization stockCount totalSold");

// const productOrgMap = new Map(
//   products.map(p => [String(p._id), p.organization])
// );

//  for (const item of productList) {
//     const product = productMap.get(String(item.product));

//     if (!product) {
//       throw new Error("Product not found");
//     }

//     if (product.stockCount < item.quantity) {
//       throw new Error(
//         `Insufficient stock for product ${product._id}`
//       );
//     }
//   }

// const orders = productList.map(product => ({
//   product: product.product,
//   user: userId,
//   mrpRate: product.mrpRate,
//   color: product.color,
//   quantity: product.quantity,
//   discount: product.discount,
//   size: product.size,
//   tax: product.tax,
//   paymentMethod:requestData?.paymentMethod,
//   organization: productOrgMap.get(String(product.product)),
//   createdBy: userId,
// }));

// await OrderModel.insertMany(orders);


//  const totalAmount = updatedProductList.reduce(
//     (sum, prod) => sum + (prod.payableAmount || 0),
//     0
//   );

//   const balanceAfterDiscount = totalAmount * (1 - Number(discount) / 100);
//   const payableAmount =isVatApplied === true ? balanceAfterDiscount * (1 + Number(tax) / 100): balanceAfterDiscount;
//   const previousUser = await ProductTransaction.findOne().sort({ createdAt: -1 });

//   const lastNumber =previousUser?.predefinedBillNo?.match(/\d+$/)?.[0] || '0000000';
//   const newNumber = (parseInt(lastNumber, 10) + 1).toString().padStart(7, '0');
//   const predefinedBillNo = `${"TRANS"}${newNumber}`;

//   // Inventory batch processing
//   let batches: any = [];
//   const isPurchaseLikeCategory = ['PURCHASE', 'OLDSTOCK'].includes(requestData?.category) 
//   if (isPurchaseLikeCategory) {

//     batches = await createInventoryByType(
//       updatedProductList,

//       { ...requestData,  productList, discount, tax, isVatApplied },
//       userId,
//       organization
//     );

//     updatedProductList.forEach((product: any) => {
//       product.batches = batches
//         .filter(
//           (batch: any) =>
//             String(batch.product) === String(product.product)
//         )
//         .map((matchedBatch: any) => matchedBatch._id);
//     });
//   }

//   // Inventory reduction for sales or returns
//   const isSaleCategory = ['SALE', 'PURCHASERETURN'].includes(
//     requestData?.category
//   );

//   if (isSaleCategory && requestData?.paymentStatus === 'PAID') {
//     await updateInventoryProducts(
//       updatedProductList,
//       { ...requestData,  productList, discount, tax, isVatApplied },
//       userId
//     );
//   }
  
//   const result = await ProductTransaction.create({
//     ...requestData,
//     productList:updatedProductList,
//     predefinedBillNo,
//     // transaction:requestData?.category,
//     totalAmount,
//     tax,
//     isVatApplied,
//     discount,
//     payableAmount,
//     createdBy: userId,
//   });

//    // Handle financial transaction if paid
//     if (requestData?.paymentStatus === 'PAID' || requestData?.paymentStatus === 'PARTIALLY-PAID') {
//     const isPurchaseOrReturn = ['PURCHASE', 'SALERETURN'].includes(
//       requestData.category
//     );

//     const transactionData: IFinancialTransaction = {
//       date: requestData.date,
//       paymentMethod: requestData.paymentMethod,
//       linkedUser:  requestData.billingAgainst,
//       txdCategory: isPurchaseOrReturn ? 'DEBIT' : 'CREDIT',
//       remark: `Billing Against ${requestData.billingAgainst} on ${requestData.date}`,
//       txdAmount:  payableAmount,
//       bank: requestData.bank,
//       accCode:predefinedBillNo,
//       accDescription: 
//                      requestData.category === 'PURCHASE' ? constants.PAYMENTSEXPENSES.PURCHASE_VOUCHER :
//                      requestData.category === 'PURCHASERETURN' ? constants.PAYMENTSEXPENSES.PURCHASE_RETURN_VOUCHER :
//                      requestData.category === 'SALE' ? constants.PAYMENTSEXPENSES.SALES_VOUCHER :
//                      requestData.category === 'SALERETURN' ? constants.PAYMENTSEXPENSES.SALES_RETURN_VOUCHER :
//                       'NA',
//       transactionNo: requestData.transactionNo,
//       totalBalance: 0,
//       createdBy: userId,
//       updatedBy: userId,
//     };

//     await createFinancialTransaction(transactionData);
//   }

//   return result;
// };
const masterInvoiceController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IMainInvoiceController;
      const userId = req.user?.id;
      const organization = req?.user?.organization || null
      const {
        productList = [],
        tax = 0,
        discount = 0,
        ...requestData
      } = data;

      if (!Array.isArray(productList) || productList.length === 0) {
        return formatResponse(
          res,
          400,
          false,
          'Product list must contain at least one item.'
        );
      }
      const result = await createMasterInvoice(data,  userId, organization);
      await removeItemsFromCart({
        cartId: requestData?.cartId,
        productIds: productList
          .map(p => p.product?.toString())
          .filter((id): id is string => id !== undefined && id !== null)
      });

      return formatResponse(
        res,
        201,
        true,
        `${requestData.category} RECORD CREATED`,
        result
      );
    } catch (error) {
      Logger.error('Creation error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to Create Sale or Purchase Record',
        error
      );
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const {
        limit = '20',
        page = '1',
        startDate,
        endDate,
        targetMonth,
        targetYear,
        paymentStatus,
        search,
        ...rest
      } = req.query;

      const limittt = Math.max(parseInt(limit, 10), 1);
      const currentPage = Math.max(parseInt(page, 10), 1);
      const skip = (currentPage - 1) * limittt;   
       const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });


      if (startDate && endDate) {
        query.date = {
          $gte: startDate,
          $lte: endDate,
        };
      }

      if (paymentStatus) {
        if (Array.isArray(paymentStatus) && paymentStatus.length) {
          if (paymentStatus.length) {
            query['paymentStatus'] = { $in: paymentStatus };
          }
        } else if (
          typeof paymentStatus === 'string' &&
          paymentStatus.trim() !== ''
        ) {
          query['paymentStatus'] = paymentStatus.trim();
        }
      }

      if (search) {
        query.$or = [
          { predefinedBillNo: { $regex: search, $options: 'i' } },
          { invoiceNo: { $regex: search, $options: 'i' } },
          { paymentStatus: { $regex: search, $options: 'i' } },
          { paymentMethod: { $regex: search, $options: 'i' } },
        ];
      }

      const totalData = await ProductTransaction.countDocuments(query);
      const result = await ProductTransaction.find(query)
        .populate('billingAgainst', 'email role commonInfo patientInfo')
        .populate('productList.product')
        .sort('-createdAt')
        .skip(skip)
        .limit(limittt)
        .lean();

      const uniqueProductIds = new Set<string>();
      result.forEach((item) => {
        if (item?.productList) {
          item.productList
            .filter((product) => product?.product?._id)
            .forEach((product) => {
              uniqueProductIds.add(product?.product?._id?.toString() ?? '');
            });
        }
      });

      
      const structuredData = result.filter((item) => {
        try {
          const startDate = new Date(item.date);
          const attYear = startDate.getFullYear().toString();
          const attMonth = (startDate.getMonth() + 1)
            .toString()
            .padStart(2, '0');
          return attYear === targetYear && attMonth === targetMonth;
        } catch (error) {
          Logger.warn(
            `Invalid date format for medical inventory: ${item.date}`
          );
          return false;
        }
      });

      const filteredResult = targetMonth
        ? structuredData
        : result;

      const response = {
        invoices: filteredResult,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limittt || totalData,
          pages: limittt ? Math.ceil(totalData / limittt) : 1,
        },
      };

      return formatResponse(
        res,
        200,
        true,
        'Sale or Purchase Record fetched',
        response
      );
    } catch (error) {
      Logger.error('Sale or Purchase Record fetch error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to fetch Sale or Purchase Record',
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await ProductTransaction.findById(req.params.id)
        .populate('billingAgainst', 'email role commonInfo patientInfo')
        .populate('productList.product')

      if (!result)
        return formatResponse(
          res,
          404,
          false,
          'Sale or Purchase Record not found'
        );

      return formatResponse(
        res,
        200,
        true,
        'Sale or Purchase Record fetched',
        result
      );
    } catch (error) {
      Logger.error('Sale or Purchase Record fetch error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to fetch Sale or Purchase Record',
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {
        productList = [],
        discount = 0,
        tax = 13,
        isVatApplied,
        paidAmount=0,
        ...updateData
      } = req.body;
      const userId = req?.user?.id;
      const organization = req?.user?.id;

      const existingRecord = await ProductTransaction.findById(req.params.id);
      if (!existingRecord) {
        return formatResponse(
          res,
          404,
          false,
          'Sale or Purchase Record Not Found'
        );
      }

      const isVatAppliedCondition = isVatApplied ? isVatApplied :  existingRecord.isVatApplied;
      const productListFinal = productList.length > 0 ? productList :  existingRecord.productList;

      if (!Array.isArray(productListFinal)) {
        return formatResponse(res, 400, false, 'Invalid product list');
      }

        const updatedProductList = productListFinal.map((product) => {
          const productTotal = product.totalAmount || 0;
          const productDiscount = product.discount ?? 0;
          const productTax = product.tax ?? 0;

        const discounted = productTotal * (1 - productDiscount / 100);
        const payable = discounted * (1 + productTax / 100);

        return {
          ...product,
          payableAmount: parseFloat(payable.toFixed(2)),
        };
      });

      const totalAmount = updatedProductList.length
        ? updatedProductList.reduce((sum, prod) => sum + (prod.payableAmount || 0), 0)
        : existingRecord.totalAmount;

      const balanceAfterDiscount = totalAmount * (1 - Number(discount) / 100);
      const payableAmount = isVatAppliedCondition === true ? balanceAfterDiscount * (1 + Number(tax) / 100): balanceAfterDiscount;
      const dueAmount = payableAmount - paidAmount

      const updatedRecord = await ProductTransaction.findByIdAndUpdate(
        req.params.id,
         {
          $set: {
            ...updateData,
            productList:updatedProductList,
            tax,
            isVatApplied:isVatAppliedCondition,
            discount,
            totalAmount,
            dueAmount,
            paidAmount,
            paymentStatus: updateData.deliveryStatus === "DELIVERED"? "PAID": "PENDING",
            payableAmount,
            updatedBy: userId,
          },
         },
        { new: true }
      );

      if (
        updateData?.category === 'PURCHASE' &&
        updateData?.paymentStatus === 'PAID'
      ) {
        await createInventoryByType(
          updatedProductList,
          { ...updateData, productList, discount, tax },
          userId,
          organization
        );
      }

      if (
        updateData?.category === 'SALE' &&
        updateData?.paymentStatus === 'PAID'
      ) {
        await updateInventoryProducts(
          updatedProductList,
          { ...updateData, productList, discount, tax },
          userId
        );
      }

      if (
        updateData?.category === 'RETURN' &&
        updateData?.paymentStatus === 'PAID'
      ) {
        await updateInventoryProducts(
          updatedProductList,
          { ...updateData, productList, discount, tax },
          userId
        );
      }

      if (updateData?.paymentStatus === 'PAID' || updateData?.paymentStatus === 'PARTIALLY-PAID') {
        const isPurchaseOrReturn = ['PURCHASE', 'RETURN'].includes(
          updateData.category
        );
        const transactionData: IFinancialTransaction = {
          date: updateData.date,
          paymentMethod: updateData.paymentMethod,
          accCode:updateData.predefinedBillNo,
          accDescription: 
                     updateData.category === 'PURCHASE' ? constants.PAYMENTSEXPENSES.PURCHASE_VOUCHER :
                     updateData.category === 'PURCHASERETURN' ? constants.PAYMENTSEXPENSES.PURCHASE_RETURN_VOUCHER :
                     updateData.category === 'SALE' ? constants.PAYMENTSEXPENSES.SALES_VOUCHER :
                     updateData.category === 'SALERETURN' ? constants.PAYMENTSEXPENSES.SALES_RETURN_VOUCHER :
                      'NA',
          linkedUser: isPurchaseOrReturn
            ? updateData.vendor
            : updateData.billingAgainst,
          txdCategory: isPurchaseOrReturn ? 'DEBIT' : 'CREDIT',
          remark: `Billing Against ${
            isPurchaseOrReturn ? updateData.vendor : updateData.billingAgainst
          } on ${updateData.date}`,
          txdAmount: payableAmount,
          bank: updateData.bank,
          transactionNo: updateData.transactionNo,
          totalBalance: 0,
          createdBy: userId,
          updatedBy: userId,
        };
        await createFinancialTransaction(transactionData);
      }

      if (!updatedRecord) {
        return formatResponse(
          res,
          404,
          false,
          'Failed to update: Record not found after update'
        );
      }

      return formatResponse(
        res,
        200,
        true,
        'Sale or Purchase Record updated successfully',
        updatedRecord
      );
    } catch (error) {
      Logger.error('Sale or Purchase Record update error:', error);
      return formatResponse(res, 500, false, 'Internal Server Error', error);
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || '[]');
      const submissionPromises = multiId.map(async (id) => {
        const res = await ProductTransaction.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null;
        }
        return res.deleteOne();
      });

      const results = await Promise.all(submissionPromises);
      return formatResponse(
        res,
        200,
        true,
        `You have Deleted ${results.filter(Boolean).length} data`
      );
    } catch (error) {
      Logger.error('Deletion error:', error);
      return formatResponse(res, 500, false, 'Failed to delete');
    }
  },
};


const toNumber = (val: any): number => {
  const num = Number(val);
  return isNaN(num) ? 0 : num;
};

const mergeProductList = (
  existing: any[] = [],
  incoming: any[] = []
) => {
  const map = new Map<string, any>();

  // Load existing products
  existing.forEach((item) => {
    map.set(String(item.product), {
      ...item,
      quantity: toNumber(item.quantity),
      purchaseRate: toNumber(item.purchaseRate),
      totalAmount:
        toNumber(item.quantity) * toNumber(item.purchaseRate),
    });
  });

  // Merge incoming products
  incoming.forEach((item) => {
    const key = String(item.product);

    const incomingQty = toNumber(item.quantity);
    const incomingRate = toNumber(item.purchaseRate);

    if (map.has(key)) {
      const old = map.get(key);

      const quantity = old.quantity + incomingQty;
      const purchaseRate = old.purchaseRate || incomingRate;

      map.set(key, {
        ...old,
        quantity,
        purchaseRate,
        totalAmount: quantity * purchaseRate,
      });
    } else {
      map.set(key, {
        ...item,
        quantity: incomingQty,
        purchaseRate: incomingRate,
        totalAmount: incomingQty * incomingRate,
      });
    }
  });

  return Array.from(map.values());
};


const cartController = {
 create: async (req: any, res: Response) => {
    try {
      const { productList = [], ...requestData } = req.body as ICart;
      const userId = req.user?.id;

      if (!userId) {
        return formatResponse(res, 401, false, "Unauthorized");
      }

      let cart = await CartModel.findOne({ user: userId });

      // 🔄 Update cart
      if (cart) {
        const mergedProducts = mergeProductList(
          cart.productList,
          productList
        );

        const totalAmount = mergedProducts.reduce(
          (sum, prod) => sum + (Number(prod.totalAmount) || 0),
          0
        );

        cart.productList = mergedProducts;
        cart.totalAmount = totalAmount;
        cart.updatedBy = userId;

        await cart.save();

        return formatResponse(
          res,
          200,
          true,
          "Cart updated successfully",
          cart
        );
      }

      // 🆕 Create new cart
      const normalizedProducts = productList.map((prod) => {
        const quantity = Number(prod.quantity) || 0;
        const purchaseRate = Number(prod.purchaseRate) || 0;

        return {
          ...prod,
          quantity,
          purchaseRate,
          totalAmount: quantity * purchaseRate,
        };
      });

      const totalAmount = normalizedProducts.reduce(
        (sum, prod) => sum + prod.totalAmount,
        0
      );

      const result = await CartModel.create({
        ...requestData,
        productList: normalizedProducts,
        user: userId,
        totalAmount,
        createdBy: userId,
      });

      return formatResponse(
        res,
        201,
        true,
        "Product added to cart",
        result
      );
    } catch (error) {
      Logger.error("Cart creation/update error:", error);

      return formatResponse(
        res,
        500,
        false,
        "Failed to process cart",
        error
      );
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const {
        limit = '20',
        page = '1',
        search,
        ...rest
      } = req.query;

      const limittt = Math.max(parseInt(limit, 10), 1);
      const currentPage = Math.max(parseInt(page, 10), 1);
      const skip = (currentPage - 1) * limittt;
      const organization= req?.user?.organization
       const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });

      if(organization !==null){
        query.organization=organization
      }

      const totalData = await CartModel.countDocuments(query);
      const result = await CartModel.find(query)
        .populate('createdBy', 'email role commonInfo _id')
        .populate('productList.product')
        .sort('-createdAt')
        .skip(skip)
        .limit(limittt)
        .lean();

  
      const response = {
        purchaserequests: result,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limittt || totalData,
          pages: limittt ? Math.ceil(totalData / limittt) : 1,
        },
      };

      return formatResponse(
        res,
        200,
        true,
        'Cart fetched',
        response
      );
    } catch (error) {
      Logger.error('Cart fetch error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to fetch Cart',
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await CartModel.findById(req.params.id)
        .populate('createdBy', 'email role commonInfo _id')
        .populate('productList.product')
      if (!result)
        return formatResponse(
          res,
          404,
          false,
          'Cart not found'
        );

      return formatResponse(
        res,
        200,
        true,
        'Cart fetched',
        result
      );
    } catch (error) {
      Logger.error('Cart fetch error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to fetch Cart',
        error
      );
    }
  },
  myCart: async (req: any, res: Response) => {
    try {
      const userId = req.user?.id;
      const result = await CartModel.findOne({
        user:userId
      })
        .populate('createdBy', 'email role commonInfo _id')
        .populate('productList.product', "productName details images mrpRate slug oldRate stockCount")
      if (!result)
        return formatResponse(
          res,
          404,
          false,
          'Cart not found'
        );

      return formatResponse(
        res,
        200,
        true,
        'Cart fetched',
        result
      );
    } catch (error) {
      Logger.error('Cart fetch error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to fetch Cart',
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;
        const oldData = await CartModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Cart Not Found");
          return;
        }
   
      const result = await CartModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Cart not found");

      return formatResponse(
        res,
        200,
        true,
        "Cart updated",
        result
      );
    } catch (error) {
      Logger.error("Cart update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Cart",
        error
      );
    }
  },
  removeProductFromCart: async (req: any, res: Response) => {
  try {
    const { productIds, cartItemIds } = req.body;
    const cartId = req?.params?.id;

    const updatedCart = await removeItemsFromCart({
      cartId,
      productIds,
      cartItemIds
    });

    if (!updatedCart) {
      return formatResponse(res, 404, false, "Cart not found");
    }

    return formatResponse(
      res,
      200,
      true,
      "Product(s) removed from cart",
      updatedCart
    );

  } catch (error) {
    Logger.error("Remove product from cart error:", error);
    return formatResponse(
      res,
      500,
      false,
      "Failed to remove product from cart",
      error
    );
  }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || '[]');
      const submissionPromises = multiId.map(async (id) => {
        const res = await CartModel.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null;
        }
        return res.deleteOne();
      });

      const results = await Promise.all(submissionPromises);
      return formatResponse(
        res,
        200,
        true,
        `You have Deleted ${results.filter(Boolean).length} data`
      );
    } catch (error) {
      Logger.error('Deletion error:', error);
      return formatResponse(res, 500, false, 'Failed to delete');
    }
  },
};


const orderController = {
  create: async (req: any, res: Response) => {
    try {
      const requestData = req?.body as IOrderStatus;
      const userId = req?.user?.id;

      const result = await createOrder(requestData, userId);
      return formatResponse(
        res,
        201,
        true,
        `Order created...`,
        result
      );
    } catch (error) {
      Logger.error('Creation error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to Create Order',
        error
      );
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const {
        limit = '20',
        page = '1',
        search,
        ...rest
      } = req.query;

      const limittt = Math.max(parseInt(limit, 10), 1);
      const currentPage = Math.max(parseInt(page, 10), 1);
      const skip = (currentPage - 1) * limittt;  
      const organization = req.user?.organization;
       const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });
      
      if (organization !== null) {
        query.organization = organization;
      }

      const totalData = await OrderModel.countDocuments(query);
      const result = await OrderModel.find(query)
        .populate('product')
        .populate("user", "email commonInfo commissionRate")
        .populate('organization', "organizationName email contactNo")
        .sort('-createdAt')
        .skip(skip)
        .limit(limittt)
        .lean();

  
      const response = {
        data: result,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limittt || totalData,
          pages: limittt ? Math.ceil(totalData / limittt) : 1,
        },
      };

      return formatResponse(
        res,
        200,
        true,
        'Order fetched',
        response
      );
    } catch (error) {
      Logger.error('Order fetch error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to fetch Order',
        error
      );
    }
  },
  myOrders: async (req: any, res: Response) => {
    try {
      const {
        limit = '20',
        page = '1',
        search,
        ...rest
      } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1);
      const currentPage = Math.max(parseInt(page, 10), 1);
      const skip = (currentPage - 1) * limittt;  
      const userId = req.user?.id;
       const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });
       if (userId !== null) {
        query.user = userId;
      }
     
      const totalData = await OrderModel.countDocuments(query);
      const result = await OrderModel.find(query)
        .populate('product')
        .populate("user", "email commonInfo commissionRate")
        .populate('organization', "organizationName email contactNo")
        .sort('-createdAt')
        .skip(skip)
        .limit(limittt)
        .lean();

      const response = {
        data: result,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limittt || totalData,
          pages: limittt ? Math.ceil(totalData / limittt) : 1,
        },
      };

      if (!result)
        return formatResponse(
          res,
          404,
          false,
          'Order not found'
        );

      return formatResponse(
        res,
        200,
        true,
        'Order fetched',
        response
      );
    } catch (error) {
      Logger.error('Order fetch error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to fetch Order',
        error
      );
    }
  },
  productToberevied: async (req: any, res: Response) => {
  try {
    const userId = req.user?.id;
    const orders = await OrderModel.find({ user: userId })
      .populate("product")
      .populate('organization', "organizationName email contactNo")

    if (!orders || orders.length === 0) {
      return formatResponse(res, 404, false, "Order not found");
    }

    const productIds = orders.map((order: any) => order.product?._id);

    const reviewedProducts = await ReviewModel.find({
      createdBy: userId,
      product: { $in: productIds },
    }).select("product");

    const reviewedProductIds = reviewedProducts.map((r: any) =>
      r.product.toString()
    );

    const filteredOrders = orders.filter(
      (order: any) =>
        order.product &&
        !reviewedProductIds.includes(order.product._id.toString())
    );

    return formatResponse(
      res,
      200,
      true,
      "Products available for review",
      filteredOrders
    );
  } catch (error) {
    Logger.error("Order fetch error:", error);
    return formatResponse(res, 500, false, "Failed to fetch Order", error);
  }
  },
  update: async (req: any, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const updateData = req.body;
    const userId = req?.user?.id;
    const newStatus = updateData?.deliveryStatus;

    const oldData: any = await OrderModel.findById(req.params.id).session(session);
    if (!oldData) {
      await session.abortTransaction();
      return formatResponse(res, 404, false, "Order Not Found");
    }

    const oldStatus = oldData.deliveryStatus;

    const productDetails: any = await ProductModel.findById(oldData.product).session(session);
    if (!productDetails) {
      await session.abortTransaction();
      return formatResponse(res, 404, false, "Product Not Found");
    }

    const quantity = oldData?.quantity || 1;

    if (oldStatus === newStatus) {
      await session.commitTransaction();
      return formatResponse(res, 200, true, "No changes detected", oldData);
    }

    if (newStatus === "SHIPPED" && oldStatus !== "SHIPPED") {
      if (productDetails.stockCount < quantity) {
        await session.abortTransaction();
        return formatResponse(res, 400, false, "Insufficient stock");
      }

      await ProductModel.findByIdAndUpdate(
        productDetails._id,
        {
          $inc: {
            stockCount: -quantity,
            totalSold: quantity,
          },
        },
        { session }
      );
    }
    if (
      oldStatus === "SHIPPED" &&
      (newStatus === "CANCELLED" || newStatus === "RETURNED")
    ) {
      await ProductModel.findByIdAndUpdate(
        productDetails._id,
        {
          $inc: {
            stockCount: quantity,
            totalSold: -quantity,
          },
        },
        { session }
      );
    }

    if (oldStatus === "DELIVERED" && newStatus === "RETURNED") {
      await ProductModel.findByIdAndUpdate(
        productDetails._id,
        {
          $inc: {
            stockCount: quantity,
            totalSold: -quantity,
          },
        },
        { session }
      );
    }

    const updatedOrder = await OrderModel.findByIdAndUpdate(
      req.params.id,
      {
        ...updateData,
        updatedBy: userId,
      },
      { new: true, session }
    );

    if(updateData?.deliveryStatus === "SHIPPED"){ 
      const notificationData: any = { 
        user: oldData?.user, 
        key1:productDetails?.productName, 
        key2:oldData?._id, 
        date:today, 
        type: constants.NotificationType.ORDERSHIPPED 
      }; 
      await createNotification(notificationData, userId); 
    }else if(updateData?.deliveryStatus === "DELIVERED"){ 
      const notificationData: any = { 
        user: oldData?.user, 
        key1:productDetails?.productName, 
        date:today, 
        type: constants.NotificationType.ORDERDELIVERED 
      }; 
      await createNotification(notificationData, userId); 
    }else if(updateData?.deliveryStatus === "CANCELLED"){ 
      const notificationData: any = { 
        user: oldData?.user, 
        key1:productDetails?.productName, 
        date:today, 
        type: constants.NotificationType.ORDERCANCELLED 
      }; 
      const notification1Data: any = { 
        user: productDetails?.createdBy, 
        key1:productDetails?.productName, 
        date:today, 
        type: constants.NotificationType.ORDERCANCELLED 
      }; 
      await createNotification(notificationData, userId); 
      await createNotification(notification1Data, userId); 
    }else if(updateData?.deliveryStatus === "RETURNED"){ 
      const notificationData: any = { 
        user: oldData?.user, 
        key1:productDetails?.productName, 
        date:today, 
        type: constants.NotificationType.ORDERRETURNED 
      }; 
      await createNotification(notificationData, userId); 
    }

   if (
      updatedOrder?.deliveryStatus === "SHIPPED" &&
      updatedOrder?.paymentStatus === "PAID"
    ) {
       await CouponList.findOneAndUpdate(
        {
          user: oldData?.user,
          isActive: false,
          txdId: oldData?.orderID,
        },
        {
          $set: { isActive: true },
        },
        { new: true, session }
      );
    }

    await session.commitTransaction();
    await deleteCache(`products:id:${req.params.id}`);
    await deleteCacheByPattern("products*");



    return formatResponse(res, 200, true, "Order updated", updatedOrder);

  } catch (error) {
    await session.abortTransaction();
    Logger.error("Order update error:", error);

    return formatResponse(
      res,
      500,
      false,
      "Failed to update order",
      error
    );
  } finally {
    session.endSession();
  }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || '[]');
      const submissionPromises = multiId.map(async (id) => {
        const res = await OrderModel.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null;
        }
        return res.deleteOne();
      });

      const results = await Promise.all(submissionPromises);
      return formatResponse(
        res,
        200,
        true,
        `You have Deleted ${results.filter(Boolean).length} data`
      );
    } catch (error) {
      Logger.error('Deletion error:', error);
      return formatResponse(res, 500, false, 'Failed to delete');
    }
  },
};

export {
  masterInvoiceController,
  cartController,
  createMasterInvoice,
  orderController
};
