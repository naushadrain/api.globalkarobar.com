import Logger from "../../utils/logUtils";
import {ProductCategoryModel,  ProductBrandModel, ProductModel, ReviewModel } from "../model/inventory/product.model";
import {InventoryModel, WareHouseModel} from "../model/inventory/inventory.model";
import { IProduct, IInventory, IProductBrand, IProductCategory, IWarehouse, IReviewList} from "../types/inventory/inventory.types";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import slugify from "slugify";
import { Types } from "mongoose";
import { User } from "../model/common/user.model";
import { createNotification } from './notification.controller';
import constants from "../constants";
import { OrganizationModel } from "../model/common/organization.model";
import { setCache, getCache, deleteCache, deleteCacheByPattern } from "../utilities/redisHelper";
import { uploadBase64Image, uploadMultipleImages, getKeyFromUrl } from "../utilities/rustfsHandler";
const CACHE_TTL = 3600; // 1 hour cache

const sendOfferNotificationToAllUsers = async ({
  productName,
  offer,
  validUpto,
  organizationName,
  createdBy,
}: any) => {
  const users = await User.find({
    FCMToken: { $exists: true, $ne: null },
  }).lean();

  if (!users.length) return;

  const notificationPayload = {
    type: constants.NotificationType.NEWSTOCKOFFER,
    date: validUpto,
    key1: productName,
    key2: organizationName,
    key3: `${offer}% OFF`,
    isRead: false,
  };

  await Promise.all(
    users.map((user) =>
      createNotification(
        {
          ...notificationPayload,
          user: user._id,
        },
        createdBy
      )
    )
  );
};


const productCategory = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IProductCategory;
      const {logo,  ...requestedData } = data;
      const userId = req.user?.id

        // Generate base slug from product name
    const baseSlug = slugify(data.name, {
      lower: true,
      strict: true,
      trim: true,
    });

    let slug = baseSlug;
    let slugCount = 1;

    // Ensure slug uniqueness
    while (await ProductModel.exists({ slug })) {
      slug = `${baseSlug}-${slugCount++}`;
    }

      let finalImageUrl = logo || null;
      if (logo && logo.trim() !== "") {
          const { url } = await uploadBase64Image(logo);
          finalImageUrl = url;
     }

    const result = await ProductCategoryModel.create({
          ...requestedData,
          slug,
          logo:finalImageUrl,
          createdBy: userId,
         });

     await deleteCacheByPattern("productCategory*");
      return formatResponse(
        res,
        201,
        true,
        "Product Category Created",
        result
      );
    } catch (error) {
      Logger.error("Product Category Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Product Category",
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
      
      const cacheKey = `productCategory:all:${JSON.stringify(req.query)}`;
      const cached = await getCache(cacheKey);
      if (cached) return formatResponse(res, 200, true, "Product Categories fetched (from cache)", cached);

       const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });

      if (search) {
        query.$or = [
          { name: { $regex: search, $options: "i" } },
          { slug: { $regex: search, $options: "i" } },
        ];
      }

      const totalData = await ProductCategoryModel.countDocuments(query);
      const result = await ProductCategoryModel.find(query)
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

      await setCache(cacheKey, response, CACHE_TTL);
      return formatResponse(
        res,
        200,
        true,
        "Product Category fetched",
        response
      );
    } catch (error) {
      Logger.error("Product Category fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Product Category",
        error
      );
    }
  },
  getBySlug: async (req: any, res: Response) => {
    try {
      const result = await ProductCategoryModel.findOne(
        { slug: req.params.slug }
      )
      if (!result)
        return formatResponse(res, 404, false, "Product Category not found");

      return formatResponse(
        res,
        200,
        true,
        "Product Category fetched by slug",
        result
      );
    } catch (error) {
      Logger.error("Product Category fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Product Category",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await ProductCategoryModel.findById(
        req.params.id
      )
      .populate('subCategories', 'name details')
      if (!result)
        return formatResponse(res, 404, false, "Product Category not found");

      return formatResponse(
        res,
        200,
        true,
        "Product Category fetched",
        result
      );
    } catch (error) {
      Logger.error("Product Category fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Product Category",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {logo,  ...updateData } = req.body;
        const oldData = await ProductCategoryModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Product Category Not Found");
          return;
        }

        let finalCoverImage = oldData.logo;
        if (logo) {
          if (logo.startsWith("data:")) {
            const { url } = await uploadBase64Image(logo, oldData.logo);
            finalCoverImage = url;
          } else {
            finalCoverImage = logo; // already URL
          }
        }
   
      const result = await ProductCategoryModel.findByIdAndUpdate(
        req.params.id,
        { ...updateData, logo: finalCoverImage },
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Product Category not found");

      return formatResponse(
        res,
        200,
        true,
        "Product Category updated",
        result
      );
    } catch (error) {
      Logger.error("Product Category update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Product Category",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await ProductCategoryModel.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null; 
        }
        return res.deleteOne();
      });
  
      const results = await Promise.all(submissionPromises);
      return formatResponse(res, 200, true, `You have Deleted ${results.filter(Boolean).length} Product Category`);
  
    } catch (error) {
      Logger.error("Deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete");
    }
  }, 
};

const warehouse = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IWarehouse;
      const {  ...requestedData } = data;
      const userId = req.user?.id
        const organization = req.user?.organization || null;
        const result = await WareHouseModel.create({
          ...requestedData,
          createdBy: userId,
          organization: organization,
         });
      return formatResponse(
        res,
        201,
        true,
        "Ware House Created",
        result
      );
    } catch (error) {
      Logger.error("Ware House Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Ware House",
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

      const totalData = await WareHouseModel.countDocuments(query);
      const result = await WareHouseModel.find(query)
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);
      
      const response = {
          warehouses: result,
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
        "Ware House fetched",
        response
      );
    } catch (error) {
      Logger.error("Ware House fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Ware House",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await WareHouseModel.findById(
        req.params.id
      )
      if (!result)
        return formatResponse(res, 404, false, "Ware House not found");

      return formatResponse(
        res,
        200,
        true,
        "Ware House fetched",
        result
      );
    } catch (error) {
      Logger.error("Ware Housefetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Ware House",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;
        const oldData = await WareHouseModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Ware House Not Found");
          return;
        }
   
      const result = await WareHouseModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Ware House not found");

      return formatResponse(
        res,
        200,
        true,
        "Ware House updated",
        result
      );
    } catch (error) {
      Logger.error("Ware House update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Ware House",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await WareHouseModel.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null; 
        }
        return res.deleteOne();
      });
  
      const results = await Promise.all(submissionPromises);
      return formatResponse(res, 200, true, `You have Deleted ${results.filter(Boolean).length} Product Category`);
  
    } catch (error) {
      Logger.error("Deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete");
    }
  }, 
};

const productBrand = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IProductBrand;
      const {logo,  ...requestedData } = data;
      const userId = req?.user?.id
        const organization = req?.user?.organization || null;  
        let finalImageUrl = logo || null;
          if (logo && logo.trim() !== "") {
              const { url } = await uploadBase64Image(logo);
              finalImageUrl = url;
        }
        const result = await ProductBrandModel.create({
          organization,
          ...requestedData,
          logo:finalImageUrl,
          createdBy: userId,
         });
      return formatResponse(
        res,
        201,
        true,
        "Product Brand Created",
        result
      );
    } catch (error) {
      Logger.error("Product Brand Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Product Brand",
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
          { name: { $regex: search, $options: "i" } },
          { details: { $regex: search, $options: "i" } },
        ];
      }

      const totalData = await ProductBrandModel.countDocuments(query);
      const result = await ProductBrandModel.find(query)
        .populate('category', 'name details')
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);
      
      const response = {
          brands: result,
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
        "Product Brand fetched",
        response
      );
    } catch (error) {
      Logger.error("Product Brand fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Product Brand",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await ProductBrandModel.findById(
        req.params.id
      )
     .populate('category', 'name details')
      if (!result)
        return formatResponse(res, 404, false, "Product Brand not found");

      return formatResponse(
        res,
        200,
        true,
        "Product Brand fetched",
        result
      );
    } catch (error) {
      Logger.error("Product Brand fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Product Brand",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {logo,  ...updateData } = req.body;
        const oldData = await ProductBrandModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Product Brand Not Found");
          return;
        }

      let finalImage = oldData.logo;
        if (logo) {
          if (logo.startsWith("data:")) {
            const { url } = await uploadBase64Image(logo, oldData.logo);
            finalImage = url;
          } else {
            finalImage = logo; 
          }
        }
   
      const result = await ProductBrandModel.findByIdAndUpdate(
        req.params.id,
        { ...updateData, logo: finalImage },
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Product Brand not found");

      return formatResponse(
        res,
        200,
        true,
        "Product Brand updated",
        result
      );
    } catch (error) {
      Logger.error("Product Brand update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Product Brand",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await ProductBrandModel.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null; 
        }
        return res.deleteOne();
      });
  
      const results = await Promise.all(submissionPromises);
      return formatResponse(res, 200, true, `You have Deleted ${results.filter(Boolean).length} Product Brand`);
  
    } catch (error) {
      Logger.error("Deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete");
    }
  }, 
};

const product = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body;
      const userId = req?.user?.id;
      const organizationId = req?.user?.organization;

      const [user, organization] = await Promise.all([
        User.findById(userId).lean(),
        OrganizationModel.findById(organizationId).lean(),
      ]);

      if (!user) return formatResponse(res, 400, false, "User not found.");
      if (!user.isActive) return formatResponse(res, 403, false, "Setup your profile.");
      if (!organization) return formatResponse(res, 400, false, "Organization not found.");
      if (!data.mrpRate || data.mrpRate <= 0) return formatResponse(res, 400, false, "Invalid product price.");

      const baseSlug = slugify(data.productName, { lower: true, strict: true, trim: true });
      let slug = baseSlug;
      let counter = 1;

      while (await ProductModel.exists({ slug })) {
        slug = `${baseSlug}-${counter++}`;
      }

      let priceAfterOffer = data.mrpRate;
      if (data.offer && data.offer > 0) {
        priceAfterOffer = Math.max(data.mrpRate - (data.mrpRate * data.offer) / 100, 0);
      }
        const imagesList = await Promise.all(
          (data?.images || []).map(async (img: any) => {
            let uploadedImage = img.image;

            if (img.image && img.image.startsWith("data:")) {
              const uploadRes = await uploadBase64Image(img.image);
              uploadedImage = uploadRes?.url;
            }

            return {
              code: img.code || "",
              sizesAvailable: img.sizesAvailable?.length ? img.sizesAvailable : ["L"],
              image: uploadedImage || "",
            };
          })
        );
      
      const product = await ProductModel.create({
        ...data,
        images:imagesList,
        organization: organizationId,
        slug,
        priceAfterOffer,
        createdBy: userId,
      });

      if (data.differenciator === "Offer") {
        sendOfferNotificationToAllUsers({
          productName: data.productName,
          offer: data.offer,
          validUpto: data.valiedUpto,
          organizationName: organization.organizationName,
          createdBy: userId,
        }).catch(err => Logger.error("Offer notification error:", err));
      }

      await deleteCacheByPattern("products*");

      return formatResponse(res, 201, true, "Product Created Successfully", product);
    } catch (error) {
      Logger.error("Product Creation error:", error);
      return formatResponse(res, 500, false, "Failed to Create Product", error);
    }
  },
  // GET ALL PRODUCTS
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, sortBy, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit as string, 10), 1);
      const currentPage = Math.max(parseInt(page as string, 10), 1);
      const skip = (currentPage - 1) * limittt;

      const cacheKey = `products:all:${JSON.stringify(req.query)}`;
      const cached = await getCache(cacheKey);
      if (cached) return formatResponse(res, 200, true, "Products fetched (from cache)", cached);

      const query: any = { ...rest };
      if (search) {
        query.$or = [
          { productName: { $regex: search, $options: "i" } },
          { productCode: { $regex: search, $options: "i" } },
        ];
      }

      let sortOption: any = { visitCount: -1, createdAt: -1 };
      if (sortBy) {
        const [field, order] = (sortBy as string).split(":");
        sortOption = { [field]: order === "asc" ? 1 : -1 };
      }

      const totalData = await ProductModel.countDocuments(query);
      const result = await ProductModel.find(query)
        .sort(sortOption)
        .populate("category", "name logo")
        .populate("brand", "name logo")
        .skip(skip)
        .limit(limittt);

      const responseData = {
        products: result,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limittt,
          pages: limittt ? Math.ceil(totalData / limittt) : 1,
        },
      };

      await setCache(cacheKey, responseData, CACHE_TTL);

      return formatResponse(res, 200, true, "Products fetched", responseData);
    } catch (error) {
      Logger.error("Product fetch error:", error);
      return formatResponse(res, 500, false, "Failed to fetch Product", error);
    }
  },
  // getMyproduct 
  getMyProducts: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, sortBy, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit as string, 10), 1);
      const currentPage = Math.max(parseInt(page as string, 10), 1);
      const skip = (currentPage - 1) * limittt;
      const organization = req?.user?.organization;

      const query: any = { ...rest };
          if(organization){
        query.organization = organization;
      }

      if (search) {
        query.$or = [
          { productName: { $regex: search, $options: "i" } },
          { productCode: { $regex: search, $options: "i" } },
        ];
      }

      const totalData = await ProductModel.countDocuments(query);
      const result = await ProductModel.find(query)
        .sort('-createdAt')
        .populate("category", "name details")
        .populate("brand")
        .skip(skip)
        .limit(limittt);

      const responseData = {
        products: result,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limittt,
          pages: limittt ? Math.ceil(totalData / limittt) : 1,
        },
      };
      
      return formatResponse(res, 200, true, "Products fetched", responseData);
    } catch (error) {
      Logger.error("Product fetch error:", error);
      return formatResponse(res, 500, false, "Failed to fetch Product", error);
    }
  },
  // get by category slug 
  getByCategorySlug: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, sortBy, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit as string, 10), 1);
      const currentPage = Math.max(parseInt(page as string, 10), 1);
      const skip = (currentPage - 1) * limittt;

      const cacheKey = `products:category:${req.params.slug}:${JSON.stringify(req.query)}`;
      const cached = await getCache(cacheKey);
      if (cached) return formatResponse(res, 200, true, "Products fetched (from cache)", cached);

      const query: any = { ...rest };


      if (search) {
        query.$or = [
          { productName: { $regex: search, $options: "i" } },
          { productCode: { $regex: search, $options: "i" } },
        ];
      }

      let sortOption: any = { visitCount: -1, createdAt: -1 };
      if (sortBy) {
        const [field, order] = (sortBy as string).split(":");
        sortOption = { [field]: order === "asc" ? 1 : -1 };
      }

    const categoryBySlug = await ProductCategoryModel.findOne(
        { slug: req.params.slug }
      )

      if (!categoryBySlug){
        return formatResponse(res, 404, false, "Product Category not found");
      }
      if(categoryBySlug && categoryBySlug._id) {
        query.category = categoryBySlug._id;
      }

      const totalData = await ProductModel.countDocuments(query);
      const result = await ProductModel.find(query)
        .sort(sortOption)
        .populate("category", "name details")
        .populate("brand")
        .skip(skip)
        .limit(limittt);

      const responseData = {
        products: result,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limittt,
          pages: limittt ? Math.ceil(totalData / limittt) : 1,
        },
      };

      await setCache(cacheKey, responseData, CACHE_TTL);

      return formatResponse(res, 200, true, "Products fetched", responseData);
    } catch (error) {
      Logger.error("Product fetch error:", error);
      return formatResponse(res, 500, false, "Failed to fetch Product", error);
    }
  },
  // GET PRODUCT BY ID
  getById: async (req: any, res: Response) => {
    try {
      const cacheKey = `products:id:${req.params.id}`;
      const cached = await getCache(cacheKey);
      if (cached) return formatResponse(res, 200, true, "Product fetched (from cache)", cached);

      const result = await ProductModel.findById(req.params.id).populate("category", "name details");
      if (!result) return formatResponse(res, 404, false, "Product not found");

      const updateData = { visitCount: (result.visitCount || 0) + 1 };
      await ProductModel.findByIdAndUpdate(req.params.id, updateData, { new: true });

      const reviewList = await ReviewModel.find({ product: result._id })
        .sort("-createdAt")
        .skip(0)
        .limit(20)
        .populate("product")
        .populate("createdBy", "commonInfo");

      const responseData = { result, reviewList };
      await setCache(cacheKey, responseData, CACHE_TTL);

      return formatResponse(res, 200, true, "Product fetched", responseData);
    } catch (error) {
      Logger.error("Product fetch error:", error);
      return formatResponse(res, 500, false, "Failed to fetch Product", error);
    }
  },
  // get by slug 
  getBySlug: async (req: any, res: Response) => {
    try {
      const cacheKey = `products:slugid:${req.params.slug}`;
      const cached = await getCache(cacheKey);
      if (cached) return formatResponse(res, 200, true, "Product fetched (from cache)", cached);

      const result = await ProductModel.findOne(
        { slug: req.params.slug }
      ).populate("category", "name details");
      if (!result) return formatResponse(res, 404, false, "Product not found");

      const updateData = { visitCount: (result.visitCount || 0) + 1 };
      await ProductModel.findByIdAndUpdate(req.params.id, updateData, { new: true });

      const reviewList = await ReviewModel.find({ product: result._id })
        .sort("-createdAt")
        .skip(0)
        .limit(20)
        .populate("product")
        .populate("createdBy", "commonInfo");

      const responseData = { result, reviewList };
      await setCache(cacheKey, responseData, CACHE_TTL);

      return formatResponse(res, 200, true, "Product fetched", responseData);
    } catch (error) {
      Logger.error("Product fetch error:", error);
      return formatResponse(res, 500, false, "Failed to fetch Product", error);
    }
  },
  update: async (req: any, res: Response) => {
  try {
    const updateData = req.body;
    const userId = req?.user?.id;
    const organizationId = req?.user?.organization;

    const oldData = await ProductModel.findOne({
      _id: req.params.id,
      organization: organizationId,
    });

    if (!oldData)
      return formatResponse(res, 404, false, "Product Not Found");

    if (updateData.mrpRate && updateData.mrpRate <= 0) {
      return formatResponse(res, 400, false, "Invalid product price.");
    }

    if (
      updateData.productName &&
      updateData.productName !== oldData.productName
    ) {
      const baseSlug = slugify(updateData.productName, {
        lower: true,
        strict: true,
        trim: true,
      });

      let slug = baseSlug;
      let counter = 1;

      while (
        await ProductModel.exists({
          slug,
          _id: { $ne: oldData._id },
        })
      ) {
        slug = `${baseSlug}-${counter++}`;
      }

      updateData.slug = slug;
    }

    if (updateData.mrpRate || updateData.offer) {
      const mrpRate = updateData.mrpRate ?? oldData.mrpRate;
      const offer = updateData.offer ?? oldData.offer;

      let priceAfterOffer = mrpRate;

      if (offer && offer > 0) {
        priceAfterOffer = Math.max(
          mrpRate - (mrpRate * offer) / 100,
          0
        );
      }

      updateData.priceAfterOffer = priceAfterOffer;
    }

    if (updateData.images) {
      // Files still used by images the client kept (sent back as URLs).
      // These must never be overwritten.
      const keptKeys = new Set(
        (updateData.images || [])
          .map((img: any) => getKeyFromUrl(img?.image))
          .filter(Boolean)
      );
      const oldImages: any[] = oldData.images || [];

      const imagesList = await Promise.all(
        (updateData.images || []).map(async (img: any, index: number) => {
          let uploadedImage = img.image;

          if (img.image && img.image.startsWith("data:")) {
            // Replace the old image at the same position in place (same
            // path) when that file isn't still used by another image.
            const oldUrl = oldImages[index]?.image;
            const oldKey = getKeyFromUrl(oldUrl);
            const reuseUrl = oldKey && !keptKeys.has(oldKey) ? oldUrl : undefined;

            const uploadRes = await uploadBase64Image(img.image, reuseUrl);
            uploadedImage = uploadRes?.url;
          }

          return {
            code: img.code || "",
            sizesAvailable:
              img.sizesAvailable?.length ? img.sizesAvailable : ["L"],
            image: uploadedImage || "",
          };
        })
      );

      updateData.images = imagesList;
    }

    const result = await ProductModel.findByIdAndUpdate(
      req.params.id,
      {
        ...updateData,
        updatedBy: userId,
      },
      { new: true }
    );

    if (!result)
      return formatResponse(res, 404, false, "Product not found");

    if (
      updateData.differenciator === "Offer" &&
      (updateData.offer || updateData.valiedUpto)
    ) {
      sendOfferNotificationToAllUsers({
        productName: result.productName,
        offer: result.offer,
        validUpto: result.valiedUpto,
        organizationName: "",
        createdBy: userId,
      }).catch((err) =>
        Logger.error("Offer notification error:", err)
      );
    }

    await deleteCache(`products:id:${req.params.id}`);
    await deleteCacheByPattern("products*");

    return formatResponse(
      res,
      200,
      true,
      "Product updated successfully",
      result
    );
  } catch (error) {
    Logger.error("Product update error:", error);
    return formatResponse(
      res,
      500,
      false,
      "Failed to update Product",
      error
    );
  }
  },

  // DELETE PRODUCTS
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");

      const submissionPromises = multiId.map(async (id) => {
        const res = await ProductModel.findById(id);
        if (!res) return null;
        return res.deleteOne();
      });

      const results = await Promise.all(submissionPromises);

      // Invalidate all related product cache
      multiId.forEach(async (id) => await deleteCache(`products:id:${id}`));
      await deleteCacheByPattern("products*");

      return formatResponse(res, 200, true, `You have Deleted ${results.filter(Boolean).length} Product`);
    } catch (error) {
      Logger.error("Deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete");
    }
  },
};

const updateInventory = async (
  inventoryId: Types.ObjectId | string,
  data: IInventory,
  userId: Types.ObjectId | string
): Promise<IInventory | null> => {
  try {
    const { transaction, quantity: changeInStock, ...otherFields } = data;
    const inventory = await InventoryModel.findById(inventoryId);
     if (!inventory) {
        Logger.warn(`Inventory not found with ID: ${inventoryId}`);
        return null;
        }
       let newAvailableStock = inventory.quantity || 0;
       if (transaction === "SALE") {
          newAvailableStock -= changeInStock;
          if (newAvailableStock < 0) {
            Logger.warn(`Insufficient stock for SALE: Attempted to reduce to ${newAvailableStock}`);
            throw new Error("Insufficient stock for sale.");
          }
        } else if (transaction === "PURCHASE") {
          newAvailableStock += changeInStock;
        } else if (transaction === "SALESRETURN") {
          newAvailableStock += changeInStock;
        }else if (transaction === "PURCHASERETURN") {
          newAvailableStock -= changeInStock;
        }else if (transaction === "WITHRAW") {
          newAvailableStock -= changeInStock;
        }else if (transaction === "RESTOCK") {
          newAvailableStock += changeInStock;
        } else{
          Logger.warn(`Invalid category: ${transaction}`);
          throw new Error("Invalid category for inventory update.");
        }

    const updatedInventory = await InventoryModel.findByIdAndUpdate(
      inventoryId,
      {
        $set: {
          ...otherFields,
          quantity: newAvailableStock,
          updatedBy: userId,
        },
      },
      { new: true }
    );
    return updatedInventory;
  } catch (error) {
    Logger.error(`Error updating inventory [${inventoryId}]:`, error);
    throw error;
  }
};

const createInventory = async (data: IInventory, organization: any, userId: any) => {
  const {  ...otherFields } = data;
  return InventoryModel.create({
    ...otherFields,
    createdBy:userId,
    organization
  });
};

const inventoryController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IInventory;
      const userId = req?.user?.id
      const organization = req?.user?.organization || null;
      const result = await createInventory(data, organization,   userId);
      return formatResponse(
        res,
        201,
        true,
        "Inventory Created",
        result
      );
    } catch (error) {
      Logger.error("Inventory Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Inventory",
        error
      );
    }
  },
  getAll: async (req: any, res: Response) => {
  try {
    const { 
      limit = "20", 
      page = "1", 
      startDate, 
      endDate, 
      targetMonth, 
      targetYear,  
      search,
      combinedData,
      productCategory,
      ...rest 
    } = req.query;
    const organization = req.user?.organization || null;
    const limitNum = Math.max(parseInt(limit, 10), 1);
    const currentPage = Math.max(parseInt(page, 10), 1);
    const skip = (currentPage - 1) * limitNum;
    const baseQuery: any = { ...rest };

    if (organization !== null) {
      baseQuery.organization = organization;
    }

    // Date range filter
    if (startDate && endDate) {
      baseQuery.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Initial DB query
    let inventoryQuery = InventoryModel.find(baseQuery)
      .populate("product")
      .sort("-createdAt");

    const totalData = await InventoryModel.countDocuments(baseQuery);
    const result = await inventoryQuery.skip(skip).limit(limitNum);

    // Filter by targetMonth and targetYear
    let filteredData = result;
    if (targetMonth && targetYear) {
      filteredData = filteredData.filter(item => {
        const itemDate = new Date(item.date);
        const year = itemDate.getFullYear().toString();
        const month = (itemDate.getMonth() + 1).toString().padStart(2, '0');
        return year === targetYear && month === targetMonth;
      });
    }

    if (search) {
      const searchRegex = new RegExp(search, "i");
      filteredData = filteredData.filter(item =>
        searchRegex.test(item?.batchNo || '') ||
        searchRegex.test(item?.manufactureDate || '') ||
        searchRegex.test(item?.expiryDate || '') ||
        searchRegex.test(item?.date || '') ||
        (typeof item.product === 'object' && item.product !== null && 'name' in item.product && searchRegex.test((item.product as any).name || ''))
      );
    }

    // Filter by productCategory
    if (productCategory) {
      filteredData = filteredData.filter(item =>
        typeof item.product === 'object' &&
        item.product !== null &&
        'productCategory' in item.product &&
        (item.product as any).productCategory === productCategory
      );
    }

    // Combine by product if required
    let finalData = filteredData;
    if (combinedData === "1") {
      const grouped = new Map<string, any>();
      for (const item of filteredData) {
        const productId = item.product?._id?.toString();
        if (!productId) continue;

        if (!grouped.has(productId)) {
          grouped.set(productId, {
            product: item.product,
            quantity: 0,
            availableQuantity: 0,
            entries: [],
          });
        }

        const group = grouped.get(productId);
        group.quantity += item.quantity || 0;
        group.availableQuantity += item.availableQuantity || 0;
        group.entries.push(item);
      }
      finalData = Array.from(grouped.values());
    }

    const response = {
      inventory: finalData,
      pagination: {
        total: totalData,
        page: currentPage,
        limit: limitNum,
        pages: Math.ceil(totalData / limitNum),
      },
    };

    return formatResponse(res, 200, true, "Inventory fetched", response);
  } catch (error) {
    Logger.error("Inventory fetch error:", error);
    return formatResponse(res, 500, false, "Failed to fetch Inventory", error);
  }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await InventoryModel.findById(
        req.params.id
      )
      if (!result)
        return formatResponse(res, 404, false, "Inventory not found");

      return formatResponse(
        res,
        200,
        true,
        "Inventory fetched",
        result
      );
    } catch (error) {
      Logger.error("Inventory fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Inventory",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const inventoryId = req.params.id;
      const updateData = req.body;
      const userId = req.user?.id
       const updatedInventory = await updateInventory(inventoryId, updateData, userId);
      if (!updatedInventory) {
        return formatResponse(res, 404, false, "Inventory not found");
      }
      return formatResponse(res, 200, true, "Inventory updated", updatedInventory);
    } catch (error) {
      Logger.error("Inventory update error:", error);
      return formatResponse(res, 500, false, "Failed to update Inventory", error);
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await InventoryModel.findById(id);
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

const reviewController = {
  create: async (req: any, res: Response) => {
  try {
    const data = req.body as IReviewList;
    const { product, reviewerRating, ...requestData } = data;

    const userId = req.user?.id;
    if (!userId) {
      return formatResponse(res, 401, false, "Unauthorized");
    }

    if (!product || !reviewerRating) {
      return formatResponse(res, 400, false, "Product and rating are required");
    }

    const result = await ReviewModel.create({
      ...requestData,
      product,
      reviewerRating,
      createdBy: userId,
    });

    const stats = await ReviewModel.aggregate([
      { $match: { product: result.product } },
      {
        $group: {
          _id: "$product",
          avgRating: { $avg: "$reviewerRating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const avgRating = stats[0]?.avgRating || 0;
    const totalReviews = stats[0]?.totalReviews || 0;

    await ProductModel.findByIdAndUpdate(result.product, {
      rating: Number(avgRating.toFixed(1)), // rounded
      totalReviews,
    });

    return formatResponse(
      res,
      201,
      true,
      "Review Created",
      result
    );
  } catch (error) {
    Logger.error("Review Creation error:", error);
    return formatResponse(
      res,
      500,
      false,
      "Failed to Create Review",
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
      const totalData = await ReviewModel.countDocuments(query);
      const result = await ReviewModel.find(query)
        .sort("-createdAt")
        .skip(skip)
        .populate({
            path: 'product',
            populate: [
              { path: 'organization', select: "organizationName email" },
            ]
          })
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
        "Review fetched",
        response
      );
    } catch (error) {
      Logger.error("Review fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Review",
        error
      );
    }
  },
  myReview: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1); 
      const currentPage = Math.max(parseInt(page, 10), 1); 
      const skip = (currentPage - 1) * limittt;  
      const userId = req?.user?.id     
      
      const query: any = {};
      Object.keys(rest).forEach((key) => {
        query[key] = rest[key];
      });
      if(userId){
        query.createdBy=userId
      }

      const totalData = await ReviewModel.countDocuments(query);
      const result = await ReviewModel.find(query)
        .sort("-createdAt")
        .skip(skip)
        .populate({
            path: 'product',
            populate: [
              { path: 'organization', select: "organizationName email" },
            ]
          })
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
        "Review fetched",
        response
      );
    } catch (error) {
      Logger.error("Review fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Review",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await ReviewModel.findById(
        req.params.id
      ).populate("product")
       .populate("product.organization", "organizationName email")

      if (!result)
        return formatResponse(res, 404, false, "Review not found");

      return formatResponse(
        res,
        200,
        true,
        "Review fetched",
        result
      );
    } catch (error) {
      Logger.error("Review fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Review",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;

        const oldData = await ReviewModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Review Not Found");
          return;
        }
   
      const result = await ReviewModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Review not found");

      return formatResponse(
        res,
        200,
        true,
        "Review updated",
        result
      );
    } catch (error) {
      Logger.error("Review update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Review",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await ReviewModel.findById(id);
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
  updateInventory,
  createInventory,
  productCategory,
  productBrand,
  product,
  inventoryController,
  warehouse,
  reviewController
 };
