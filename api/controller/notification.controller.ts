import Logger from "../../utils/logUtils";
import {NotificationModel} from "../model/common/notification.model";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import { INotification} from "../types/common/notification.types";
import {
  predefinedMessage,
  firebaseMessage,
  predefinedTitle
 } from "../utilities/notificationHandler"
import { User } from "../model/common/user.model";

const createNotification = async (data: INotification,  userId:any ) => {
  const {type, date, title, user, concernedUser1, key1, key2, key3,  ...otherFields } = data;
   const concernedUserData = await User.findById(user)
   const concernedUser1Data = await User.findById(concernedUser1)
        const messageData={
            type: type,
            concernedUser: concernedUserData?.commonInfo?.personalInfo?.fullName || "",
            concernedUser1: concernedUser1Data?.commonInfo?.personalInfo?.fullName || "",
            date: date,
            key1: key1,
            key2: key2,
            key3: key3,
        }      
       const notification = await NotificationModel.create({
            ...otherFields, type, user, date, concernedUser1,
            title:predefinedTitle(messageData),
            body:predefinedMessage(messageData),
            createdBy:userId
          });
  {concernedUserData?.FCMToken && (
     await firebaseMessage({
         token: concernedUserData?.FCMToken || "",
         notification:{
          title:predefinedTitle(messageData),
          body:predefinedMessage(messageData),
         },
         data:{
          type,
         }
    })
  )}
  return notification;
};

const notificationController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as INotification;
      const userId = req.user?.id
      const result = await createNotification(data, userId);
    
      return formatResponse(
        res,
        201,
        true,
        "Notification Created",
        result
      );
    } catch (error) {
      Logger.error("Notification Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Notification",
        error
      );
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", startDate, role, endDate, targetMonth, targetYear,  search, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1); 
      const currentPage = Math.max(parseInt(page, 10), 1); 
      const skip = (currentPage - 1) * limittt;     
      const userId = req.user.id  
      const isSuperadmin = req?.user?.isSuperAdmin  
      const query: any = {
      };
    
      if(!isSuperadmin){
        query.user=userId
      }
      

      Object.keys(rest).forEach((key) => {
        query[key] = rest[key];
      });

      if (startDate && endDate) {
        query.date = {
          $gte: new Date(startDate),
          $lte: new Date(endDate),
        };
      }
      const totalData = await NotificationModel.countDocuments(query);
      const result = await NotificationModel.find(query)
        .populate("user", "email role commonInfo")
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);
      
      const filteredData = role
        ? result.filter((record) => (record?.user as any)?.role === role)
        : result;

    const structuredData = filteredData.filter(item => {
      try {
          const startDate = new Date(item.date);
          const attYear = startDate.getFullYear().toString();
          const attMonth = (startDate.getMonth() + 1).toString().padStart(2, '0'); 
          return attYear === targetYear && attMonth === targetMonth;
      } catch (error) {
        Logger.warn(`Invalid date format for notification record: ${item.date}`);
         return false; 
      }
    });
    
      const response = {
          notifications: targetMonth? structuredData:filteredData,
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
        "Notification fetched",
        response
      );
    } catch (error) {
      Logger.error("Notification fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Notification",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await NotificationModel.findById(
        req.params.id
      )
      if (!result)
        return formatResponse(res, 404, false, "Notification not found");

      return formatResponse(
        res,
        200,
        true,
        "Notification fetched",
        result
      );
    } catch (error) {
      Logger.error("Notification fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Notification",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;

        const oldData = await NotificationModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Notification Not Found");
          return;
        }
   
      const result = await NotificationModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Notification not found");

      return formatResponse(
        res,
        200,
        true,
        "Notification updated",
        result
      );
    } catch (error) {
      Logger.error("Notification update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Notification",
        error
      );
    }
  },
  bulKUpdate: async (req: any, res: Response) => {
  try {
    const { ids } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return formatResponse(res, 400, false, "Ids array is required");
    }

    const result = await NotificationModel.updateMany(
      { _id: { $in: ids } },
      { $set: { isRead: true } }
    );

    if (result.matchedCount === 0) {
      return formatResponse(res, 404, false, "No notifications found");
    }

    return formatResponse(
      res,
      200,
      true,
      `${result.modifiedCount} notifications marked as read`
    );
  } catch (error) {
    Logger.error("Notification bulk update error:", error);

    return formatResponse(
      res,
      500,
      false,
      "Failed to update notifications",
      error
    );
  }
  },

  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.body;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await NotificationModel.findById(id);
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
  notificationController,
  createNotification
 };
