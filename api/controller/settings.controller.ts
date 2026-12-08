import Logger from "../../utils/logUtils";
import {  SystemSettingModel } from "../model/settings/device.model";
import {  AboutUsModel, ReturnPolicyModel,NewsletterModel , ContactUsModel, BannerModel, FooterLinksModel } from "../model/settings/website.model";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import {   ISystemSetting } from "../types/setting/device.types";
import {   IAboutUs, INewsLetter, IContactus, IFooterLinks } from "../types/setting/website.types";
import { setCache, getCache, deleteCache, deleteCacheByPattern } from "../utilities/redisHelper";
const CACHE_TTL = 3600; // 1 hour
import { uploadBase64Image, uploadMultipleImages } from "../utilities/rustfsHandler";

const systemSettingController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as ISystemSetting;
      const organization = req?.user?.organization || null
      const {  ...requestData } = data;
      const result = await SystemSettingModel.create({
        ...requestData,
        organization,
        createdBy: req.user?.id,
      });
      return formatResponse(
        res,
        201,
        true,
        "System Setting Created",
        result
      );
    } catch (error) {
      Logger.error("System Setting Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create System Setting",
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
      const totalData = await SystemSettingModel.countDocuments(query);
      const result = await SystemSettingModel.find(query)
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
        "System Setting fetched",
        response
      );
    } catch (error) {
      Logger.error("System Setting fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch System Setting",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await SystemSettingModel.findById(
        req.params.id
      )

      if (!result)
        return formatResponse(res, 404, false, "System Setting not found");

      return formatResponse(
        res,
        200,
        true,
        "System Setting fetched",
        result
      );
    } catch (error) {
      Logger.error("System Setting fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch System Setting",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;

        const oldData = await SystemSettingModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "System Setting Not Found");
          return;
        }
   
      const result = await SystemSettingModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "System Setting not found");

      return formatResponse(
        res,
        200,
        true,
        "System Setting updated",
        result
      );
    } catch (error) {
      Logger.error("System Setting update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update System Setting",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await SystemSettingModel.findById(id);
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

const aboutUsController = {
  create: async (req: any, res: Response) => {
    try {
      const {  ...requestData } =req.body as IAboutUs;

      const result = await AboutUsModel.create({
        ...requestData,
        createdBy: req.user?.id,
      });
      return formatResponse(
        res,
        201,
        true,
        "System Setting Created",
        result
      );
    } catch (error) {
      Logger.error("System Setting Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create System Setting",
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
      const totalData = await AboutUsModel.countDocuments(query);
      const result = await AboutUsModel.find(query)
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
        "About Us fetched",
        response
      );
    } catch (error) {
      Logger.error("About Us fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch About Us",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await AboutUsModel.findById(
        req.params.id
      )

      if (!result)
        return formatResponse(res, 404, false, "About Us not found");

      return formatResponse(
        res,
        200,
        true,
        "About Us fetched",
        result
      );
    } catch (error) {
      Logger.error("About Us fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch About Us",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;

        const oldData = await AboutUsModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "About Us Not Found");
          return;
        }
   
      const result = await AboutUsModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "About Us not found");

      return formatResponse(
        res,
        200,
        true,
        "About Us updated",
        result
      );
    } catch (error) {
      Logger.error("About Us update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update About Us",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await AboutUsModel.findById(id);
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

const footerLinkController = {
  create: async (req: any, res: Response) => {
    try {
      const {  ...requestData } =req.body as IFooterLinks;

      const result = await FooterLinksModel.create({
        ...requestData,
        createdBy: req.user?.id,
      });
      return formatResponse(
        res,
        201,
        true,
        "Footer links Created",
        result
      );
    } catch (error) {
      Logger.error("Footer links Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Footer links",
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
      const totalData = await FooterLinksModel.countDocuments(query);
      const result = await FooterLinksModel.find(query)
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
        "Footer Links fetched",
        response
      );
    } catch (error) {
      Logger.error("Footer Links fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Footer Links",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await FooterLinksModel.findById(
        req.params.id
      )

      if (!result)
        return formatResponse(res, 404, false, "Footer Links not found");

      return formatResponse(
        res,
        200,
        true,
        "Footer Links fetched",
        result
      );
    } catch (error) {
      Logger.error("Footer Links fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Footer Links",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;

        const oldData = await FooterLinksModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Footer Links Not Found");
          return;
        }
   
      const result = await FooterLinksModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Footer Links not found");

      return formatResponse(
        res,
        200,
        true,
        "Footer Links updated",
        result
      );
    } catch (error) {
      Logger.error("Footer Links update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Footer Links",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await FooterLinksModel.findById(id);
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

const returnPolicyController = {
  create: async (req: any, res: Response) => {
    try {
      const {  ...requestData } =req.body as IAboutUs;

      const result = await ReturnPolicyModel.create({
        ...requestData,
        createdBy: req.user?.id,
      });
      return formatResponse(
        res,
        201,
        true,
        "Return Policy Created",
        result
      );
    } catch (error) {
      Logger.error("Return Policy Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Return Policy",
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
      const totalData = await ReturnPolicyModel.countDocuments(query);
      const result = await ReturnPolicyModel.find(query)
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
        "Return Policy fetched",
        response
      );
    } catch (error) {
      Logger.error("Return Policy fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Return Policy",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await ReturnPolicyModel.findById(
        req.params.id
      )

      if (!result)
        return formatResponse(res, 404, false, "Return Policy not found");

      return formatResponse(
        res,
        200,
        true,
        "Return Policy fetched",
        result
      );
    } catch (error) {
      Logger.error("Return Policy fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Return Policy",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;

        const oldData = await ReturnPolicyModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Return Policy Not Found");
          return;
        }
   
      const result = await ReturnPolicyModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Return Policy not found");

      return formatResponse(
        res,
        200,
        true,
        "Return Policy updated",
        result
      );
    } catch (error) {
      Logger.error("Return Policy update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Return Policy",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await ReturnPolicyModel.findById(id);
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

const newsLetterController = {
  create: async (req: any, res: Response) => {
    try {
      const {  ...requestData } =req?.body as INewsLetter;

      const result = await NewsletterModel.create({
        ...requestData,
        createdBy: req.user?.id,
      });
      return formatResponse(
        res,
        201,
        true,
        "Newsletter Created",
        result
      );
    } catch (error) {
      Logger.error("Newsletter Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Newsletter",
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
      const totalData = await NewsletterModel.countDocuments(query);
      const result = await NewsletterModel.find(query)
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
        "Newsletter fetched",
        response
      );
    } catch (error) {
      Logger.error("Newsletter fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Newsletter",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await NewsletterModel.findById(
        req.params.id
      )

      if (!result)
        return formatResponse(res, 404, false, "Newsletter not found");

      return formatResponse(
        res,
        200,
        true,
        "Newsletter fetched",
        result
      );
    } catch (error) {
      Logger.error("Newsletter fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Newsletter",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;

        const oldData = await NewsletterModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Newsletter Not Found");
          return;
        }
   
      const result = await NewsletterModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Newsletter not found");

      return formatResponse(
        res,
        200,
        true,
        "Newsletter updated",
        result
      );
    } catch (error) {
      Logger.error("Newsletter update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Newsletter",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await NewsletterModel.findById(id);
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

const contactusController = {
  create: async (req: any, res: Response) => {
    try {
      const {  ...requestData } =req?.body as IContactus;

      const result = await ContactUsModel.create({
        ...requestData,
        createdBy: req.user?.id,
      });
      return formatResponse(
        res,
        201,
        true,
        "Contact Us Created",
        result
      );
    } catch (error) {
      Logger.error("Contact Us Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Contact Us",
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
      const totalData = await ContactUsModel.countDocuments(query);
      const result = await ContactUsModel.find(query)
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
        "Contact Us fetched",
        response
      );
    } catch (error) {
      Logger.error("Contact Us fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Contact Us",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await ContactUsModel.findById(
        req.params.id
      )

      if (!result)
        return formatResponse(res, 404, false, "Contact Us not found");

      return formatResponse(
        res,
        200,
        true,
        "Contact Us fetched",
        result
      );
    } catch (error) {
      Logger.error("Contact Us fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Contact Us",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;

        const oldData = await ContactUsModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Contact Us Not Found");
          return;
        }
   
      const result = await ContactUsModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Contact Us not found");

      return formatResponse(
        res,
        200,
        true,
        "Contact Us updated",
        result
      );
    } catch (error) {
      Logger.error("Contact Us update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Contact Us",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await ContactUsModel.findById(id);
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
// const bannerController = {
//   create: async (req: any, res: Response) => {
//     try {
//       const {  ...requestData } =req.body as IAboutUs;
//       const result = await BannerModel.create({
//         ...requestData,
//         createdBy: req.user?.id,
//       });
//       return formatResponse(
//         res,
//         201,
//         true,
//         "Banner Created",
//         result
//       );
//     } catch (error) {
//       Logger.error("Banner Creation error:", error);
//       return formatResponse(
//         res,
//         500,
//         false,
//         "Failed to Create Banner",
//         error
//       );
//     }
//   },
//   getAll: async (req: any, res: Response) => {
//     try {
//       const { limit = "20", page = "1", search, ...rest } = req.query;
//       const limittt = Math.max(parseInt(limit, 10), 1); 
//       const currentPage = Math.max(parseInt(page, 10), 1); 
//       const skip = (currentPage - 1) * limittt;       
      
//       const query: any = {};
//       Object.keys(rest).forEach((key) => {
//         query[key] = rest[key];
//       });
//       const totalData = await BannerModel.countDocuments(query);
//       const result = await BannerModel.find(query)
//         .sort("-createdAt")
//         .skip(skip)
//         .limit(limittt);

//         const response = {
//           data: result,
//           pagination: {
//             total:totalData,
//             page: currentPage,
//             limit: limittt || totalData,
//             pages: limittt ? Math.ceil(totalData / limittt) : 1,
//           },
//         };

//       return formatResponse(
//         res,
//         200,
//         true,
//         "Banner fetched",
//         response
//       );
//     } catch (error) {
//       Logger.error("Banner fetch error:", error);
//       return formatResponse(
//         res,
//         500,
//         false,
//         "Failed to fetch Banner",
//         error
//       );
//     }
//   },
//   getById: async (req: any, res: Response) => {
//     try {
//       const result = await BannerModel.findById(
//         req.params.id
//       )

//       if (!result)
//         return formatResponse(res, 404, false, "Banner not found");

//       return formatResponse(
//         res,
//         200,
//         true,
//         "Banner fetched",
//         result
//       );
//     } catch (error) {
//       Logger.error("Banner fetch error:", error);
//       return formatResponse(
//         res,
//         500,
//         false,
//         "Failed to fetch Banner",
//         error
//       );
//     }
//   },
//   update: async (req: any, res: Response) => {
//     try {
//       const {  ...updateData } = req.body;

//         const oldData = await BannerModel.findById(req.params.id);
//         if (!oldData) {
//           formatResponse(res, 404, false, "Banner Not Found");
//           return;
//         }
   
//       const result = await BannerModel.findByIdAndUpdate(
//         req.params.id,
//         updateData,
//         {
//           new: true,
//         }
//       );

//       if (!result)
//         return formatResponse(res, 404, false, "Banner not found");

//       return formatResponse(
//         res,
//         200,
//         true,
//         "Banner updated",
//         result
//       );
//     } catch (error) {
//       Logger.error("Banner update error:", error);
//       return formatResponse(
//         res,
//         500,
//         false,
//         "Failed to update Banner",
//         error
//       );
//     }
//   },
//   delete: async (req: any, res: Response) => {
//     try {
//       const { id } = req.query;
//       const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
//       const submissionPromises = multiId.map(async (id) => {
//         const res = await BannerModel.findById(id);
//         if (!res) {
//           console.warn(`ID ${id} not found.`);
//           return null; 
//         }
//         return res.deleteOne();
//       });
  
//       const results = await Promise.all(submissionPromises);
//       return formatResponse(res, 200, true, `You have Deleted ${results.filter(Boolean).length} data`);
  
//     } catch (error) {
//       Logger.error("Deletion error:", error);
//       return formatResponse(res, 500, false, "Failed to delete");
//     }
//   }, 
// };


const bannerController = {
  // CREATE BANNER
  create: async (req: any, res: Response) => {
    try {
      const requestData = req.body
      const singleImage = await uploadBase64Image(requestData?.imageUrl || "");
      const result = await BannerModel.create({
        ...requestData,
        imageUrl:singleImage.url,
        createdBy: req.user?.id,
      });

      // Invalidate all banner cache after creation
      await deleteCacheByPattern("banners*");

      return formatResponse(res, 201, true, "Banner Created", result);
    } catch (error) {
      Logger.error("Banner Creation error:", error);
      return formatResponse(res, 500, false, "Failed to Create Banner", error);
    }
  },

  // GET ALL BANNERS
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1);
      const currentPage = Math.max(parseInt(page, 10), 1);
      const skip = (currentPage - 1) * limittt;

      const cacheKey = `banners:all:${JSON.stringify(req.query)}`;
      const cached = await getCache(cacheKey);
      if (cached) return formatResponse(res, 200, true, "Banners fetched (from cache)", cached);

      const query: any = { ...rest };
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ];
      }

      const totalData = await BannerModel.countDocuments(query);
      const result = await BannerModel.find(query)
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);

      const responseData = {
        data: result,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limittt,
          pages: limittt ? Math.ceil(totalData / limittt) : 1,
        },
      };

      await setCache(cacheKey, responseData, CACHE_TTL);

      return formatResponse(res, 200, true, "Banners fetched", responseData);
    } catch (error) {
      Logger.error("Banner fetch error:", error);
      return formatResponse(res, 500, false, "Failed to fetch Banner", error);
    }
  },

  // GET BANNER BY ID
  getById: async (req: any, res: Response) => {
    try {
      const cacheKey = `banners:id:${req.params.id}`;
      const cached = await getCache(cacheKey);
      if (cached) return formatResponse(res, 200, true, "Banner fetched (from cache)", cached);

      const result = await BannerModel.findById(req.params.id);
      if (!result) return formatResponse(res, 404, false, "Banner not found");

      await setCache(cacheKey, result, CACHE_TTL);

      return formatResponse(res, 200, true, "Banner fetched", result);
    } catch (error) {
      Logger.error("Banner fetch error:", error);
      return formatResponse(res, 500, false, "Failed to fetch Banner", error);
    }
  },

  // UPDATE BANNER
  update: async (req: any, res: Response) => {
    try {
      const updateData = req.body;
      const oldData = await BannerModel.findById(req.params.id);
      if (!oldData) return formatResponse(res, 404, false, "Banner Not Found");

      const result = await BannerModel.findByIdAndUpdate(req.params.id, updateData, { new: true });
      if (!result) return formatResponse(res, 404, false, "Banner not found");

      // Invalidate caches
      await deleteCache(`banners:id:${req.params.id}`);
      await deleteCacheByPattern("banners*");

      return formatResponse(res, 200, true, "Banner updated", result);
    } catch (error) {
      Logger.error("Banner update error:", error);
      return formatResponse(res, 500, false, "Failed to update Banner", error);
    }
  },

  // DELETE BANNERS
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");

      const deletionPromises = multiId.map(async (id) => {
        const banner = await BannerModel.findById(id);
        if (!banner) {
          console.warn(`ID ${id} not found.`);
          return null;
        }
        return banner.deleteOne();
      });

      const results = await Promise.all(deletionPromises);

      // Invalidate cache
      multiId.forEach(async (id) => await deleteCache(`banners:id:${id}`));
      await deleteCacheByPattern("banners*");

      return formatResponse(
        res,
        200,
        true,
        `You have deleted ${results.filter(Boolean).length} banners`
      );
    } catch (error) {
      Logger.error("Banner deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete", error);
    }
  },
};

export { 
  returnPolicyController,
  systemSettingController,
  aboutUsController,
  newsLetterController,
  contactusController,
  bannerController,
  footerLinkController
 };
