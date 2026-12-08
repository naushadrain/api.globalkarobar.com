import Logger from "../../utils/logUtils";
import {  VehicleProfileModel, VehicleAssignmentModel } from "../model/cargo/cargo.model";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import {  IVehicleProfile, IVehicleAssignment } from "../types/cargo/cargo.types";

const vehicleProfileController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IVehicleProfile;
      const {  ...requestData } = data; 
      const result = await VehicleProfileModel.create({
        ...requestData,
        createdBy: req.user?.id,
      });

      return formatResponse(
        res,
        201,
        true,
        "Vehicle Profile Created",
        result
      );
    } catch (error) {
      Logger.error("Vehicle Profile Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Vehicle Profile",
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


      const totalData = await VehicleProfileModel.countDocuments(query);
      const result = await VehicleProfileModel.find(query)
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);

        const response = {
          vehicleProfiles: result,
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
        "Vehicle Profile fetched",
        response
      );
    } catch (error) {
      Logger.error("Vehicle Profile fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Vehicle Profile",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await VehicleProfileModel.findById(
        req.params.id
      )

      if (!result)
        return formatResponse(res, 404, false, "vehicle Profile not found");

      return formatResponse(
        res,
        200,
        true,
        "Vehicle Profile fetched",
        result
      );
    } catch (error) {
      Logger.error("Vehicle Profile fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Vehicle Profile",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;

        const oldData = await VehicleProfileModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Vehicle Profile Not Found");
          return;
        }
   
      const result = await VehicleProfileModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Vehicle Profile not found");

      return formatResponse(
        res,
        200,
        true,
        "Vehicle Profile updated",
        result
      );
    } catch (error) {
      Logger.error("Vehicle Profile update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Vehicle Profile",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await VehicleProfileModel.findById(id);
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

const vehicleAssignmentController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IVehicleAssignment;
      const {  ...requestData } = data;
      const result = await VehicleAssignmentModel.create({
        ...requestData,
        createdBy: req.user?.id,
      });

      return formatResponse(
        res,
        201,
        true,
        "Vehicle Assignment Created",
        result
      );
    } catch (error) {
      Logger.error("Vehicle Assignment Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Vehicle Assignment",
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


      const totalData = await VehicleAssignmentModel.countDocuments(query);
      const result = await VehicleAssignmentModel.find(query)
        .sort("-createdAt")
        .populate("assignedDriver", "email commonInfo role ")
        .populate("vehicle")
        .populate("orders")
        .populate("bank")
        .skip(skip)
        .limit(limittt);

        const response = {
          vehicleProfiles: result,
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
        "Vehicle Assignment fetched",
        response
      );
    } catch (error) {
      Logger.error("Vehicle Assignment fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Vehicle Assignment",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await VehicleAssignmentModel.findById(
        req.params.id
      ) 
       .populate("assignedDriver", "email commonInfo role ")
        .populate("vehicle")
        .populate("orders")
        .populate("bank")

      if (!result)
        return formatResponse(res, 404, false, "vehicle Assignment not found");

      return formatResponse(
        res,
        200,
        true,
        "Vehicle Assignment fetched",
        result
      );
    } catch (error) {
      Logger.error("Vehicle Assignment fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Vehicle Assignment",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;

        const oldData = await VehicleAssignmentModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Vehicle Assignment Not Found");
          return;
        }
   
      const result = await VehicleAssignmentModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Vehicle Assignment not found");

      return formatResponse(
        res,
        200,
        true,
        "Vehicle Assignment updated",
        result
      );
    } catch (error) {
      Logger.error("Vehicle Assignment update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Vehicle Assignment",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await VehicleAssignmentModel.findById(id);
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

export { 
  vehicleProfileController,
  vehicleAssignmentController
 };
