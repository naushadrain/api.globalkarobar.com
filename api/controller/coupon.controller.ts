import Logger from "../../utils/logUtils";
import { CouponModel, CouponList} from "../model/inventory/coupon.model";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import { ICoupon , ICouponList} from "../types/inventory/coupon.interface";

const generateCode = (prefix = 'CO', length = 10) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const randomPart = Array.from({ length }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
  
  return `${prefix}-${randomPart}`;
};

const couponController = {
  create: async (req: any, res: Response) => {
    try {
     const data = req.body as ICoupon;
     const {code,  ...requestData } = data;
     const result = await CouponModel.create({
        ...requestData,
        code:code ? code: generateCode(),
        createdBy: req.user?.id,
      });
      return formatResponse(
        res,
        201,
        true,
        "Coupon Created",
        result
      );
    } catch (error) {
      Logger.error("Coupon Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Coupon",
        error
      );
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1); 
      const currentPage = Math.max(parseInt(page, 10), 1); 
      const skip = (currentPage - 1) * limittt;  
      const organization=req.body.organization    
      
      const query: any = {};
      Object.keys(rest).forEach((key) => {
        query[key] = rest[key];
      });
      if(organization){
         query.organization=organization
      }

      const totalData = await CouponModel.countDocuments(query);
      const result = await CouponModel.find(query)
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);

        const response = {
          data: result,
          pagination: {
            total:totalData,
            page: currentPage,
            limit: limittt || totalData,
            pages: limittt ? Math.ceil(totalData / limittt) : 1,
          },
        };

      return formatResponse(
        res,
        200,
        true,
        "Coupon fetched",
        response
      );
    } catch (error) {
      Logger.error("Coupon fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Coupon",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await CouponModel.findById(
        req.params.id
      )
      if (!result)
        return formatResponse(res, 404, false, "Coupon not found");

      return formatResponse(
        res,
        200,
        true,
        "Coupon fetched",
        result
      );
    } catch (error) {
      Logger.error("Coupon fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Coupon",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;
      const oldData = await CouponModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Coupon Not Found");
          return;
        }
   
      const result = await CouponModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Coupon not found");

      return formatResponse(
        res,
        200,
        true,
        "Coupon updated",
        result
      );
    } catch (error) {
      Logger.error("Coupon update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Coupon",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await CouponModel.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null; 
        }
        return res.deleteOne();
      });
  
      const results = await Promise.all(submissionPromises);
      return formatResponse(res, 200, true, `You have Deleted ${results.filter(Boolean).length} data`);
  
    } catch (error) {
      Logger.error("Deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete");
    }
  }, 
};

const couponListController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as ICouponList;
      const {  ...requestData } = data;
     const result = await CouponList.create({
        ...requestData,
        createdBy: req.user?.id,
      });
      return formatResponse(
        res,
        201,
        true,
        "Coupon Created",
        result
      );
    } catch (error) {
      Logger.error("Coupon Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Coupon",
        error
      );
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1); 
      const currentPage = Math.max(parseInt(page, 10), 1); 
      const skip = (currentPage - 1) * limittt;    
      const userId=req.user?.id
      const isSuperAdmin=req?.user?.isSuperAdmin
      
      const query: any = {};
      Object.keys(rest).forEach((key) => {
        query[key] = rest[key];
      });
      if(!isSuperAdmin && userId){
        query.user=userId
      }

      const totalData = await CouponList.countDocuments(query);
      const result = await CouponList.find(query)
        .sort("-createdAt")
        .populate("coupon")
        .populate("user")
        .skip(skip)
        .limit(limittt);

        const response = {
          data: result,
          pagination: {
            total:totalData,
            page: currentPage,
            limit: limittt || totalData,
            pages: limittt ? Math.ceil(totalData / limittt) : 1,
          },
        };

      return formatResponse(
        res,
        200,
        true,
        "Coupon fetched",
        response
      );
    } catch (error) {
      Logger.error("Coupon fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Coupon",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await CouponList.findById(
        req.params.id
      ).populate("coupon")
      .populate("user")
      if (!result)
        return formatResponse(res, 404, false, "Coupon not found");

      return formatResponse(
        res,
        200,
        true,
        "Coupon fetched",
        result
      );
    } catch (error) {
      Logger.error("Coupon fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Coupon",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;
      const oldData = await CouponList.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Coupon Not Found");
          return;
        }
   
      const result = await CouponList.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Coupon not found");

      return formatResponse(
        res,
        200,
        true,
        "Coupon updated",
        result
      );
    } catch (error) {
      Logger.error("Coupon update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Coupon",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await CouponList.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null; 
        }
        return res.deleteOne();
      });
  
      const results = await Promise.all(submissionPromises);
      return formatResponse(res, 200, true, `You have Deleted ${results.filter(Boolean).length} data`);
  
    } catch (error) {
      Logger.error("Deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete");
    }
  }, 
};

export { couponController, couponListController };
