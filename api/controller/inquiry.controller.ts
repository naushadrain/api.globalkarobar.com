import Logger from "../../utils/logUtils";
import {  InquiryModel } from "../model/customer/inquiry.model";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import {  IInquiry } from "../types/Inquiry/inquiry.types";

const inquiryController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IInquiry;
      const {  ...requestData } = data;
      const result = await InquiryModel.create({
        ...requestData,
        createdBy: req.user?.id,
      });

      return formatResponse(
        res,
        201,
        true,
        "Inquiry Created",
        result
      );
    } catch (error) {
      Logger.error("Inquiry Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Inquiry",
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
      const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });

      const totalData = await InquiryModel.countDocuments(query);
      const result = await InquiryModel.find(query)
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);

        const response = {
          inquiries: result,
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
        "Inquiry fetched",
        response
      );
    } catch (error) {
      Logger.error("Inquiry fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Inquiry",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await InquiryModel.findById(
        req.params.id
      )

      if (!result)
        return formatResponse(res, 404, false, "Inquiry not found");

      return formatResponse(
        res,
        200,
        true,
        "Inquiry fetched",
        result
      );
    } catch (error) {
      Logger.error("Inquiry fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Inquiry",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;
   
        const oldData = await InquiryModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Inquiry Not Found");
          return;
        }
   
      const result = await InquiryModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Inquiry not found");

      return formatResponse(
        res,
        200,
        true,
        "Inquiry updated",
        result
      );
    } catch (error) {
      Logger.error("Inquiry update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Inquiry",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await InquiryModel.findById(id);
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

export { inquiryController };
