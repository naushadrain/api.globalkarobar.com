import Logger from "../../utils/logUtils";
import {SubscriptionModel, ServiceModel, PlanModel} from "../model/subscription/subscription.model";
import { ISubscription, IPlan, IService} from "../types/subscription/subscription.types";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
// import {createNotification} from "./notification.controller"
import constants from "../constants";

const serviceController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IService;
      const {  ...requestedData } = data;
      const userId = req.user?.id
        const result = await ServiceModel.create({
          ...requestedData,
          createdBy: userId,
         });
      return formatResponse(
        res,
        201,
        true,
        "Service Created",
        result
      );
    } catch (error) {
      Logger.error("Service Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Service",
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

      if (search) {
        query.$or = [
          { service: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ];
      }

      const totalData = await ServiceModel.countDocuments(query);
      const result = await ServiceModel.find(query)
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);
      
      const response = {
          services: result,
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
        "Service fetched",
        response
      );
    } catch (error) {
      Logger.error("Service fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Service",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await ServiceModel.findById(
        req.params.id
      )
      if (!result)
        return formatResponse(res, 404, false, "Service not found");

      return formatResponse(
        res,
        200,
        true,
        "Service fetched",
        result
      );
    } catch (error) {
      Logger.error("Service fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Service",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;
        const oldData = await ServiceModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Service Not Found");
          return;
        }
   
      const result = await ServiceModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Service not found");

      return formatResponse(
        res,
        200,
        true,
        "Service updated",
        result
      );
    } catch (error) {
      Logger.error("Service update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Service",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await ServiceModel.findById(id);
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

const planController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IPlan;
      const {services=[], vat=0,  ...requestedData } = data;
        const superAdmin = req.user?.role === "SUPERADMIN";
        if (!superAdmin) {
            formatResponse(res, 404, false, "Permission Denied");
            return;
       }
     const populatedServices = await ServiceModel.find({ _id: { $in: services } }).select("service serviceCost status");
     const totalCost = populatedServices.reduce((acc, ser) => acc + (ser?.serviceCost || 0), 0);
     const afterVatCost = totalCost*(1 + vat/100);

      const userId = req.user?.id
        const result = await PlanModel.create({
          ...requestedData,
          services,
          totalCost,
          afterVatCost,
          vat,
          createdBy: userId,
         });
      return formatResponse(
        res,
        201,
        true,
        "Subscription Plan Created",
        result
      );
    } catch (error) {
      Logger.error("Subscription Plan Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Subscription Plan",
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

      if (search) {
        query.$or = [
          { plan: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ];
      }

      const totalData = await PlanModel.countDocuments(query);
      const result = await PlanModel.find(query)
        .populate("services", "service serviceCost status")
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);
      
      const response = {
          plans: result,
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
        "Subscription Plan fetched",
        response
      );
    } catch (error) {
      Logger.error("Subscription Plan fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Subscription Plan",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await PlanModel.findById(
        req.params.id
      ).populate("services", "service serviceCost status")
      if (!result)
        return formatResponse(res, 404, false, "Subscription Plan not found");

      return formatResponse(
        res,
        200,
        true,
        "Subscription Plan fetched",
        result
      );
    } catch (error) {
      Logger.error("Subscription Plan fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Subscription Plan",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {services=[], vat,   ...updateData } = req.body;
      const userId = req.user?.id
        const superAdmin = req.user?.role === "SUPERADMIN";
        if (!superAdmin) {
            formatResponse(res, 404, false, "Permission Denied");
            return;
        }
        const oldData = await PlanModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Subscription Plan Not Found");
          return;
        }
     const actualVat =vat || oldData.vat || [];
     const finalService =services || oldData.services || [];
     const populatedServices = await ServiceModel.find({ _id: { $in: finalService } }).select("service serviceCost status");
     const totalCost = populatedServices.reduce((acc, ser) => acc + (ser?.serviceCost || 0), 0);
     const afterVatCost = totalCost*(1 + actualVat/100);
   
      const result = await PlanModel.findByIdAndUpdate(
        req.params.id,
         {
          $set: {
            ...updateData,
            totalCost,
            vat: actualVat,
            services: finalService,
            afterVatCost,
            updatedBy: userId,
          },
        },
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Subscription Plan not found");

      return formatResponse(
        res,
        200,
        true,
        "Subscription Plan updated",
        result
      );
    } catch (error) {
      Logger.error("Subscription Plan update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Subscription Plan",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await PlanModel.findById(id);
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

const subscriptionController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as ISubscription;
      const {plan, subscriptionDetails,user,  ...requestedData } = data;
      const userId = req.user?.id
      const planDetails = await PlanModel.findById(plan)
      if (!planDetails) {
        return formatResponse(res, 404, false, "Plan not found");
      }
      const result = await SubscriptionModel.create({
          ...requestedData,
          plan,
          user,
          subscriptionDetails: {
              ...subscriptionDetails,
              subscribedDate: new Date().toISOString(),
              totalCost: planDetails?.afterVatCost || 0,
            },
          createdBy: userId,
         });
      if (!result) {
        return formatResponse(res, 404, false, "Subscription not created"); 
      }
      // const notificationData: any = {
      //         date: result?.subscriptionDetails?.subscribedDate,
      //         user: result?.user,
      //         type: constants.NotificationType.PRENOTIFICATIONSUBSCRIPTION,
      //         key1: planDetails?.plan,
      //       };
      // await createNotification(notificationData ,  userId);
      
      return formatResponse(
        res,
        201,
        true,
        "Subscription Created",
        result
      );
    } catch (error) {
      Logger.error("Subscription Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Subscription",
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

      const totalData = await SubscriptionModel.countDocuments(query);
      const result = await SubscriptionModel.find(query)
        .populate("user", "email role commonInfo")
        .populate("plan", "plan description duration totalCost vat afterVatCost locations")
        .populate("organization", "organizationName address owner contactNo email")
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);
      
      const response = {
          notifications: result,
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
        "Subscription fetched",
        response
      );
    } catch (error) {
      Logger.error("Subscription fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Subscription",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await SubscriptionModel.findById(
        req.params.id
      ) 
        .populate("user", "email role commonInfo")
        .populate("plan", "plan description duration totalCost vat afterVatCost locations")
        .populate("organization", "organizationName address owner contactNo email")
      if (!result)
        return formatResponse(res, 404, false, "Subscription not found");

      return formatResponse(
        res,
        200,
        true,
        "Subscription fetched",
        result
      );
    } catch (error) {
      Logger.error("Subscription fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Subscription",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {plan,subscriptionDetails,  ...updateData } = req.body;
      const userId = req.user?.id
      const superAdmin = req.user?.role === "SUPERADMIN";
        if (!superAdmin) {
            formatResponse(res, 404, false, "Permission Denied");
            return;
        }
      const oldData = await SubscriptionModel.findById(req.params.id);
       if (!oldData) {
          formatResponse(res, 404, false, "Subscription Not Found");
          return;
       }
      const updatedPlan =  plan || oldData.plan; 
      const planDetails = await PlanModel.findById(plan)
      if (!planDetails) {
        return formatResponse(res, 404, false, "Plan not found");
      }
      const result = await SubscriptionModel.findByIdAndUpdate(
        req.params.id,
       {
          $set: {
            ...updateData,
           plan:updatedPlan,
           subscriptionDetails: {
              ...subscriptionDetails,
              totalCost: planDetails?.afterVatCost || 0,
            },
            updatedBy: userId,
          },
        },
        {
          new: true,
        }
      );
      
      if (!result)
        return formatResponse(res, 404, false, "Subscription not found");
      // if (result.status === "CANCELLED") {
      //  const notificationData: any = {
      //         date: result?.subscriptionDetails?.subscribedDate,
      //         user: result?.user,
      //         type: constants.NotificationType.SUBSCRIPTIONCANCEL,
      //         key1: planDetails?.plan,
      //       };
      // await createNotification(notificationData ,  userId);
      // } else if (result.status === "EXPIRED") {
      //   const notificationData: any = {
      //         date: result?.subscriptionDetails?.subscribedDate,
      //         user: result?.user,
      //         type: constants.NotificationType.POSTNOTIFICATIONSUBSCRIPTION,
      //         key1: planDetails?.plan,
      //       };
      //   await createNotification(notificationData ,  userId);
      // }

      return formatResponse(
        res,
        200,
        true,
        "Subscription updated",
        result
      );
    } catch (error) {
      Logger.error("Subscription update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Subscription",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await SubscriptionModel.findById(id);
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
  serviceController,
  planController,
  subscriptionController,
 };
