import swaggerJsdoc from "swagger-jsdoc";
import { SwaggerDefinition } from "swagger-jsdoc";
import path from "path";


const isProd = process.env.NODE_ENV === "production";

const swaggerDefinition: SwaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "B2B Ecommerece Server API",
    version: "1.0.0",
    description:
      "A comprehensive API for managing products, categories, and users in the B2B e-commerce platform",
    contact: {
      name: "API Support",
      email: "support@janaktech.com",
    },
    license: {
      name: "ISC",
    },
  },
  servers: [
    {
      url: "http://localhost:8080/api/v1/en",
      description: "Development server",
    },
    {
      url: "https://api.globalkarobar.com/api/v1/en",
      description: "Production server",
    },
  ],
  
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Enter JWT token",
      },
    },
   security: [
    {
      bearerAuth: [],
    },
  ],
    schemas: {
      // Common schemas
      Error: {
        type: "object",
        properties: {
          success: {
            type: "boolean",
            example: false,
          },
          message: {
            type: "string",
            example: "Error message",
          },
          error: {
            type: "object",
            description: "Error details",
          },
        },
        required: ["success", "message"],
      },
      Success: {
        type: "object",
        properties: {
          success: {
            type: "boolean",
            example: true,
          },
          message: {
            type: "string",
            example: "Operation successful",
          },
          data: {
            type: "object",
            description: "Response data",
          },
        },
        required: ["success", "message"],
      },
      Pagination: {
        type: "object",
        properties: {
          page: {
            type: "integer",
            example: 1,
            description: "Current page number",
          },
          limit: {
            type: "integer",
            example: 20,
            description: "Number of items per page",
          },
          total: {
            type: "integer",
            example: 100,
            description: "Total number of items",
          },
          pages: {
            type: "integer",
            example: 5,
            description: "Total number of pages",
          },
        },
        required: ["page", "limit", "total", "pages"],
      },

      // Category schemas
      Category: {
        type: "object",
        properties: {
          _id: {
            type: "string",
            example: "507f1f77bcf86cd799439011",
            description: "Category ID",
          },
          name: {
            type: "string",
            example: "Electronics",
            description: "Category name",
            maxLength: 100,
          },
          description: {
            type: "string",
            example: "Electronic devices and accessories",
            description: "Category description",
            maxLength: 500,
          },
          slug: {
            type: "string",
            example: "electronics",
            description: "URL-friendly category identifier",
          },
          image: {
            type: "string",
            example: "https://chino-api.webstudiomatrix.com/uploads/category-image.jpg",
            description: "Category image URL",
            nullable: true,
          },
          isActive: {
            type: "boolean",
            example: true,
            description: "Whether the category is active",
          },
          sortOrder: {
            type: "integer",
            example: 1,
            description: "Sort order for display",
          },
          parentCategory: {
            type: "string",
            example: "507f1f77bcf86cd799439012",
            description: "Parent category ID",
            nullable: true,
          },
          subcategories: {
            type: "array",
            items: {
              type: "string",
            },
            description: "Array of subcategory IDs",
          },
          createdAt: {
            type: "string",
            format: "date-time",
            example: "2024-01-01T00:00:00.000Z",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            example: "2024-01-01T00:00:00.000Z",
          },
        },
        required: ["_id", "name", "description", "slug", "isActive"],
      },
      CreateCategory: {
        type: "object",
        properties: {
          name: {
            type: "string",
            example: "Electronics",
            description: "Category name",
            maxLength: 100,
          },
          description: {
            type: "string",
            example: "Electronic devices and accessories",
            description: "Category description",
            maxLength: 500,
          },
          image: {
            type: "string",
            example: "category-image.jpg",
            description: "Category image filename",
            nullable: true,
          },
          sortOrder: {
            type: "integer",
            example: 1,
            description: "Sort order for display",
            default: 0,
          },
          parentCategory: {
            type: "string",
            example: "507f1f77bcf86cd799439012",
            description: "Parent category ID",
            nullable: true,
          },
        },
        required: ["name", "description"],
      },
      UpdateCategory: {
        type: "object",
        properties: {
          name: {
            type: "string",
            example: "Electronics",
            description: "Category name",
            maxLength: 100,
          },
          description: {
            type: "string",
            example: "Electronic devices and accessories",
            description: "Category description",
            maxLength: 500,
          },
          image: {
            type: "string",
            example: "category-image.jpg",
            description: "Category image filename",
            nullable: true,
          },
          sortOrder: {
            type: "integer",
            example: 1,
            description: "Sort order for display",
          },
          parentCategory: {
            type: "string",
            example: "507f1f77bcf86cd799439012",
            description: "Parent category ID",
            nullable: true,
          },
          isActive: {
            type: "boolean",
            example: true,
            description: "Whether the category is active",
          },
        },
      },






      // Product schemas
      Product: {
        type: "object",
        properties: {
          _id: {
            type: "string",
            example: "507f1f77bcf86cd799439011",
            description: "Product ID",
          },
          name: {
            type: "string",
            example: "iPhone 15 Pro",
            description: "Product name",
            maxLength: 200,
          },
          category: {
            type: "object",
            properties: {
              _id: {
                type: "string",
                example: "507f1f77bcf86cd799439012",
              },
              name: {
                type: "string",
                example: "Electronics",
              },
              slug: {
                type: "string",
                example: "electronics",
              },
            },
            description: "Category information",
          },
          image: {
            type: "string",
            example: "https://chino-api.webstudiomatrix.com/uploads/product-image.jpg",
            description: "Product image URL",
            nullable: true,
          },
          mfDate: {
            type: "string",
            format: "date",
            example: "2024-01-01",
            description: "Manufacture date",
          },
          expDate: {
            type: "string",
            format: "date",
            example: "2025-01-01",
            description: "Expiry date",
          },
          price: {
            type: "number",
            example: 999.99,
            description: "Product price",
            minimum: 0,
          },
          benefits: {
            type: "string",
            example: "High-quality camera, fast processor, long battery life",
            description: "Product benefits",
            maxLength: 2000,
          },
          useInstruction: {
            type: "string",
            example: "Use as directed by manufacturer",
            description: "Usage instructions",
            maxLength: 2000,
          },
          packagingForms: {
            type: "string",
            example: "Box, Manual, Charger",
            description: "Packaging forms",
            maxLength: 500,
          },
          slug: {
            type: "string",
            example: "iphone-15-pro",
            description: "URL-friendly product identifier",
          },
          isActive: {
            type: "boolean",
            example: true,
            description: "Whether the product is active",
          },
          createdAt: {
            type: "string",
            format: "date-time",
            example: "2024-01-01T00:00:00.000Z",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            example: "2024-01-01T00:00:00.000Z",
          },
        },
        required: [
          "_id",
          "name",
          "category",
          "mfDate",
          "expDate",
          "price",
          "benefits",
          "useInstruction",
          "packagingForms",
          "slug",
          "isActive",
        ],
      },


      CreateProduct: {
        type: "object",
        properties: {
          name: {
            type: "string",
            example: "iPhone 15 Pro",
            description: "Product name",
            maxLength: 200,
          },
          category: {
            type: "string",
            example: "507f1f77bcf86cd799439012",
            description: "Category ID",
          },
          image: {
            type: "string",
            example: "product-image.jpg",
            description: "Product image filename",
            nullable: true,
          },
          mfDate: {
            type: "string",
            format: "date",
            example: "2024-01-01",
            description: "Manufacture date",
          },
          expDate: {
            type: "string",
            format: "date",
            example: "2025-01-01",
            description: "Expiry date",
          },
          price: {
            type: "number",
            example: 999.99,
            description: "Product price",
            minimum: 0,
          },
          benefits: {
            type: "string",
            example: "High-quality camera, fast processor, long battery life",
            description: "Product benefits",
            maxLength: 2000,
          },
          useInstruction: {
            type: "string",
            example: "Use as directed by manufacturer",
            description: "Usage instructions",
            maxLength: 2000,
          },
          packagingForms: {
            type: "string",
            example: "Box, Manual, Charger",
            description: "Packaging forms",
            maxLength: 500,
          },
        },
        required: [
          "name",
          "category",
          "mfDate",
          "expDate",
          "price",
          "benefits",
          "useInstruction",
          "packagingForms",
        ],
      },
      UpdateProduct: {
        type: "object",
        properties: {
          name: {
            type: "string",
            example: "iPhone 15 Pro",
            description: "Product name",
            maxLength: 200,
          },
          category: {
            type: "string",
            example: "507f1f77bcf86cd799439012",
            description: "Category ID",
          },
          image: {
            type: "string",
            example: "product-image.jpg",
            description: "Product image filename",
            nullable: true,
          },
          mfDate: {
            type: "string",
            format: "date",
            example: "2024-01-01",
            description: "Manufacture date",
          },
          expDate: {
            type: "string",
            format: "date",
            example: "2025-01-01",
            description: "Expiry date",
          },
          price: {
            type: "number",
            example: 999.99,
            description: "Product price",
            minimum: 0,
          },
          benefits: {
            type: "string",
            example: "High-quality camera, fast processor, long battery life",
            description: "Product benefits",
            maxLength: 2000,
          },
          useInstruction: {
            type: "string",
            example: "Use as directed by manufacturer",
            description: "Usage instructions",
            maxLength: 2000,
          },
          packagingForms: {
            type: "string",
            example: "Box, Manual, Charger",
            description: "Packaging forms",
            maxLength: 500,
          },
          isActive: {
            type: "boolean",
            example: true,
            description: "Whether the product is active",
          },
        },
      },



      // Notification Schemas 

      Notification: {
  allOf: [
    { $ref: "#/components/schemas/CreateNotification" },
    {
      type: "object",
      properties: {
        _id: {
          type: "string",
          example: "507f1f77bcf86cd799439099",
          description: "Notification ID",
        },
        user: {
          type: "string",
          example: "507f1f77bcf86cd799439012",
          description: "Target user ID",
        },
        concernedUser1: {
          type: "string",
          example: "507f1f77bcf86cd799439013",
          description: "Concerned user ID",
          nullable: true,
        },
        isRead: {
          type: "boolean",
          example: false,
          description: "Indicates whether the notification has been read",
        },
        createdBy: {
          type: "string",
          example: "507f1f77bcf86cd799439014",
          description: "User who created the notification",
          nullable: true,
        },
        updatedBy: {
          type: "string",
          example: "507f1f77bcf86cd799439015",
          description: "User who last updated the notification",
          nullable: true,
        },
        createdAt: {
          type: "string",
          format: "date-time",
          example: "2025-01-01T10:30:00.000Z",
          description: "Notification creation time",
        },
        updatedAt: {
          type: "string",
          format: "date-time",
          example: "2025-01-02T08:15:00.000Z",
          description: "Last update time",
        },
      },
    },
  ],
},



      CreateNotification: {
        type: "object",
        properties: {
          date: {
            type: "string",
            example: "2025-01-01",
            description: "Notification date",
            nullable: true,
          },
          title: {
            type: "string",
            example: "Order Shipped",
            description: "Notification title",
            maxLength: 200,
            nullable: true,
          },
          body: {
            type: "string",
            example: "Your order #12345 has been shipped successfully",
            description: "Notification message body",
            maxLength: 2000,
            nullable: true,
          },
          type: {
            type: "string",
            example: "ORDER",
            description: "Notification type",
            nullable: true,
          },
          key1: {
            type: "string",
            example: "ORDER_ID",
            description: "Additional metadata key 1",
            nullable: true,
          },
          key2: {
            type: "string",
            example: "12345",
            description: "Additional metadata key 2",
            nullable: true,
          },
          key3: {
            type: "string",
            example: "DELIVERED",
            description: "Additional metadata key 3",
            nullable: true,
          },
          user: {
            type: "string",
            example: "507f1f77bcf86cd799439012",
            description: "Target user ID",
          },
          concernedUser1: {
            type: "string",
            example: "507f1f77bcf86cd799439013",
            description: "Concerned user ID",
            nullable: true,
          },
          isRead: {
            type: "boolean",
            example: false,
            description: "Read status of notification",
            default: false,
          },
          createdBy: {
            type: "string",
            example: "507f1f77bcf86cd799439014",
            description: "User who created the notification",
            nullable: true,
          },
          updatedBy: {
            type: "string",
            example: "507f1f77bcf86cd799439015",
            description: "User who last updated the notification",
            nullable: true,
          },
        },
        required: ["user"],
      },


      UpdateNotification: {
  type: "object",
  properties: {
    date: {
      type: "string",
      example: "2025-01-02",
      description: "Updated notification date",
      nullable: true,
    },
    title: {
      type: "string",
      example: "Order Delivered",
      description: "Updated notification title",
      maxLength: 200,
      nullable: true,
    },
    body: {
      type: "string",
      example: "Your order #12345 has been delivered successfully",
      description: "Updated notification body",
      maxLength: 2000,
      nullable: true,
    },
    type: {
      type: "string",
      example: "ORDER",
      description: "Updated notification type",
      nullable: true,
    },
    key1: {
      type: "string",
      example: "ORDER_ID",
      description: "Updated metadata key 1",
      nullable: true,
    },
    key2: {
      type: "string",
      example: "12345",
      description: "Updated metadata key 2",
      nullable: true,
    },
    key3: {
      type: "string",
      example: "DELIVERED",
      description: "Updated metadata key 3",
      nullable: true,
    },
    user: {
      type: "string",
      example: "507f1f77bcf86cd799439012",
      description: "Target user ID",
      nullable: true,
    },
    concernedUser1: {
      type: "string",
      example: "507f1f77bcf86cd799439013",
      description: "Concerned user ID",
      nullable: true,
    },
    isRead: {
      type: "boolean",
      example: true,
      description: "Mark notification as read/unread",
    },
    updatedBy: {
      type: "string",
      example: "507f1f77bcf86cd799439015",
      description: "User who updated the notification",
      nullable: true,
    },
  },
},


// Inquiry schemas
Inquiry: {
  type: "object",
  properties: {
    _id: {
      type: "string",
      example: "507f1f77bcf86cd799439011",
      description: "Inquiry ID",
    },

    organization: {
      type: "string",
      example: "507f1f77bcf86cd799439012",
      description: "Organization ID reference",
    },

    name: {
      type: "string",
      example: "John Doe",
      description: "Name of the person making the inquiry",
      maxLength: 200,
    },

    email: {
      type: "string",
      format: "email",
      example: "john.doe@example.com",
      description: "Email address of the inquirer",
      maxLength: 200,
    },

    phone: {
      type: "string",
      example: "+9779812345678",
      description: "Contact phone number",
      maxLength: 20,
    },

    subject: {
      type: "string",
      example: "Service Inquiry",
      description: "Inquiry subject",
      maxLength: 300,
    },

    message: {
      type: "string",
      example: "I would like to know more about your services.",
      description: "Inquiry message or description",
      maxLength: 5000,
    },

    status: {
      type: "string",
      enum: ["PENDING", "IN_PROGRESS", "RESOLVED", "CLOSED"],
      example: "PENDING",
      description: "Current inquiry status",
    },

    createdBy: {
      type: "string",
      example: "507f1f77bcf86cd799439013",
      description: "User ID who created the inquiry",
      nullable: true,
    },

    updatedBy: {
      type: "string",
      example: "507f1f77bcf86cd799439014",
      description: "User ID who last updated the inquiry",
      nullable: true,
    },

    createdAt: {
      type: "string",
      format: "date-time",
      example: "2024-12-01T10:00:00.000Z",
      description: "Inquiry creation timestamp",
    },

    updatedAt: {
      type: "string",
      format: "date-time",
      example: "2024-12-01T10:30:00.000Z",
      description: "Inquiry last update timestamp",
    },
  },

  required: [
    "_id",
    "organization",
    "status",
    "createdAt",
    "updatedAt",
  ],
},

// Create Inquiry schema
CreateInquiry: {
  type: "object",
  properties: {
    organization: {
      type: "string",
      example: "507f1f77bcf86cd799439012",
      description: "Organization ID reference",
    },

    name: {
      type: "string",
      example: "John Doe",
      description: "Name of the person making the inquiry",
      maxLength: 200,
    },

    email: {
      type: "string",
      format: "email",
      example: "john.doe@example.com",
      description: "Email address of the inquirer",
      maxLength: 200,
    },

    phone: {
      type: "string",
      example: "+9779812345678",
      description: "Contact phone number",
      maxLength: 20,
    },

    subject: {
      type: "string",
      example: "Service Inquiry",
      description: "Inquiry subject",
      maxLength: 300,
    },

    message: {
      type: "string",
      example: "I would like to know more about your services.",
      description: "Inquiry message or description",
      maxLength: 5000,
    },
  },

  required: ["organization"],
},


// Update Inquiry schema
   // Update Inquiry schema
UpdateInquiry: {
  type: "object",
  properties: {
    name: {
      type: "string",
      example: "John Doe",
      description: "Updated name of the inquirer",
      maxLength: 200,
    },

    email: {
      type: "string",
      format: "email",
      example: "john.updated@example.com",
      description: "Updated email address",
      maxLength: 200,
    },

    phone: {
      type: "string",
      example: "+9779812345678",
      description: "Updated phone number",
      maxLength: 20,
    },

    subject: {
      type: "string",
      example: "Updated Service Inquiry",
      description: "Updated inquiry subject",
      maxLength: 300,
    },

    message: {
      type: "string",
      example: "Updated inquiry message content.",
      description: "Updated inquiry message",
      maxLength: 5000,
    },

    status: {
      type: "string",
      enum: ["PENDING", "IN_PROGRESS", "RESOLVED", "CLOSED"],
      example: "IN_PROGRESS",
      description: "Updated inquiry status",
    },
  },
},


//Product Brand schemas

// ProductBrand schemas
ProductBrand: {
  type: "object",
  properties: {
    _id: {
      type: "string",
      example: "507f1f77bcf86cd799439011",
      description: "Product Brand ID",
    },

    organization: {
      type: "string",
      example: "507f1f77bcf86cd799439012",
      description: "Organization ID reference",
    },

    category: {
      type: "object",
      nullable: true,
      description: "Product category reference",
      properties: {
        _id: {
          type: "string",
          example: "507f1f77bcf86cd799439013",
        },
        name: {
          type: "string",
          example: "Electronics",
        },
        slug: {
          type: "string",
          example: "electronics",
        },
      },
    },

    name: {
      type: "string",
      example: "Apple",
      description: "Brand name",
      maxLength: 200,
    },

    logo: {
      type: "string",
      example: "https://chino-api.webstudiomatrix.com/uploads/brand-logo.png",
      description: "Brand logo URL",
      nullable: true,
    },

    details: {
      type: "string",
      example: "Apple is a global technology brand known for premium products.",
      description: "Brand description/details",
      maxLength: 5000,
      nullable: true,
    },

    isActive: {
      type: "boolean",
      example: true,
      description: "Whether the brand is active",
    },

    isDeleted: {
      type: "boolean",
      example: false,
      description: "Soft delete flag",
    },

    createdBy: {
      type: "string",
      example: "507f1f77bcf86cd799439014",
      description: "User ID who created the brand",
      nullable: true,
    },

    updatedBy: {
      type: "string",
      example: "507f1f77bcf86cd799439015",
      description: "User ID who last updated the brand",
      nullable: true,
    },

    createdAt: {
      type: "string",
      format: "date-time",
      example: "2024-01-01T00:00:00.000Z",
    },

    updatedAt: {
      type: "string",
      format: "date-time",
      example: "2024-01-01T00:00:00.000Z",
    },
  },

  required: [
    "_id",
    "organization",
    "name",
    "isActive",
    "isDeleted",
    "createdAt",
    "updatedAt",
  ],
},


// Create ProductBrand schema
CreateProductBrand: {
  type: "object",
  properties: {
    organization: {
      type: "string",
      example: "507f1f77bcf86cd799439012",
      description: "Organization ID reference",
    },

    category: {
      type: "string",
      example: "507f1f77bcf86cd799439013",
      description: "Product category ID (optional)",
      nullable: true,
    },

    name: {
      type: "string",
      example: "Apple",
      description: "Brand name",
      maxLength: 200,
    },

    logo: {
      type: "string",
      example: "https://chino-api.webstudiomatrix.com/uploads/brand-logo.png",
      description: "Brand logo URL",
      nullable: true,
    },

    details: {
      type: "string",
      example: "Apple is a global technology brand.",
      description: "Brand description/details",
      maxLength: 5000,
      nullable: true,
    },
  },

  required: ["organization", "name"],
},

// Update ProductBrand schema
UpdateProductBrand: {
  type: "object",
  properties: {
    category: {
      type: "string",
      example: "507f1f77bcf86cd799439013",
      description: "Updated product category ID",
      nullable: true,
    },

    name: {
      type: "string",
      example: "Apple Inc.",
      description: "Updated brand name",
      maxLength: 200,
    },

    logo: {
      type: "string",
      example: "https://chino-api.webstudiomatrix.com/uploads/brand-logo-new.png",
      description: "Updated brand logo URL",
      nullable: true,
    },

    details: {
      type: "string",
      example: "Updated brand description.",
      description: "Updated brand details",
      maxLength: 5000,
      nullable: true,
    },

    isActive: {
      type: "boolean",
      example: true,
      description: "Enable or disable brand",
    },

    isDeleted: {
      type: "boolean",
      example: false,
      description: "Soft delete flag",
    },
  },
},



// Inventory schemas
Inventory: {
  type: "object",
  properties: {
    _id: {
      type: "string",
      example: "507f1f77bcf86cd799439011",
      description: "Inventory record ID",
    },

    organization: {
      type: "string",
      example: "507f1f77bcf86cd799439012",
      description: "Organization ID reference",
    },

    product: {
      type: "object",
      description: "Product reference",
      properties: {
        _id: {
          type: "string",
          example: "507f1f77bcf86cd799439013",
        },
        name: {
          type: "string",
          example: "Brake Pad",
        },
        sku: {
          type: "string",
          example: "BP-001",
        },
      },
    },

    type: {
      type: "string",
      enum: ["PART", "PRODUCT"],
      example: "PART",
      description: "Product type",
    },

    batchNo: {
      type: "string",
      example: "BATCH-2024-01",
      description: "Batch number",
      nullable: true,
    },

    date: {
      type: "string",
      example: "2024-12-01",
      description: "Inventory transaction date",
      nullable: true,
    },

    transaction: {
      type: "string",
      enum: ["SALE", "PURCHASE", "RETURN", "TRANSFER"],
      example: "SALE",
      description: "Transaction type",
    },

    quantity: {
      type: "number",
      example: 100,
      minimum: 0,
      description: "Total inventory quantity",
    },

    reservedQuantity: {
      type: "number",
      example: 10,
      minimum: 0,
      description: "Reserved quantity",
    },

    damagedQuantity: {
      type: "number",
      example: 2,
      minimum: 0,
      description: "Damaged quantity",
    },

    minimumThreshold: {
      type: "number",
      example: 10,
      minimum: 10,
      description: "Minimum stock threshold",
    },

    purchaseRate: {
      type: "number",
      example: 500,
      description: "Purchase rate",
    },

    mrpRate: {
      type: "number",
      example: 650,
      description: "MRP rate",
    },

    storageLocation: {
      type: "string",
      example: "Rack A - Shelf 3",
      description: "Storage location in warehouse",
      nullable: true,
    },

    warehouse: {
      type: "object",
      nullable: true,
      description: "Warehouse reference",
      properties: {
        _id: {
          type: "string",
          example: "507f1f77bcf86cd799439014",
        },
        name: {
          type: "string",
          example: "Main Warehouse",
        },
      },
    },

    manufactureDate: {
      type: "string",
      example: "2024-01-01",
      description: "Manufacture date",
      nullable: true,
    },

    expiryDate: {
      type: "string",
      example: "2025-01-01",
      description: "Expiry date",
      nullable: true,
    },

    status: {
      type: "string",
      enum: ["Available", "Reserved", "Damaged", "Expired", "InTransit"],
      example: "Available",
      description: "Inventory status",
    },

    remarks: {
      type: "string",
      example: "New stock received",
      description: "Additional remarks",
      nullable: true,
    },

    isActive: {
      type: "boolean",
      example: true,
      description: "Whether inventory record is active",
    },

    isDeleted: {
      type: "boolean",
      example: false,
      description: "Soft delete flag",
    },

    createdBy: {
      type: "string",
      example: "507f1f77bcf86cd799439015",
      description: "User who created the record",
      nullable: true,
    },

    updatedBy: {
      type: "string",
      example: "507f1f77bcf86cd799439016",
      description: "User who updated the record",
      nullable: true,
    },

    createdAt: {
      type: "string",
      format: "date-time",
      example: "2024-12-01T08:00:00.000Z",
    },

    updatedAt: {
      type: "string",
      format: "date-time",
      example: "2024-12-01T09:00:00.000Z",
    },
  },

  required: [
    "_id",
    "organization",
    "product",
    "type",
    "quantity",
    "status",
    "isActive",
    "isDeleted",
    "createdAt",
    "updatedAt",
  ],
},


// Create Inventory schema
CreateInventory: {
  type: "object",
  properties: {
    organization: {
      type: "string",
      example: "507f1f77bcf86cd799439012",
      description: "Organization ID",
    },

    product: {
      type: "string",
      example: "507f1f77bcf86cd799439013",
      description: "Product ID reference",
    },

    type: {
      type: "string",
      enum: ["PART", "PRODUCT"],
      example: "PART",
      description: "Product type",
    },

    batchNo: {
      type: "string",
      example: "BATCH-2024-01",
      nullable: true,
    },

    date: {
      type: "string",
      example: "2024-12-01",
      nullable: true,
    },

    transaction: {
      type: "string",
      enum: ["SALE", "PURCHASE", "RETURN", "TRANSFER"],
      example: "SALE",
    },

    quantity: {
      type: "number",
      example: 100,
      minimum: 0,
    },

    reservedQuantity: {
      type: "number",
      example: 0,
      minimum: 0,
    },

    damagedQuantity: {
      type: "number",
      example: 0,
      minimum: 0,
    },

    minimumThreshold: {
      type: "number",
      example: 10,
      minimum: 10,
    },

    purchaseRate: {
      type: "number",
      example: 500,
    },

    mrpRate: {
      type: "number",
      example: 650,
    },

    storageLocation: {
      type: "string",
      example: "Rack A - Shelf 3",
      nullable: true,
    },

    warehouse: {
      type: "string",
      example: "507f1f77bcf86cd799439014",
      nullable: true,
    },

    manufactureDate: {
      type: "string",
      example: "2024-01-01",
      nullable: true,
    },

    expiryDate: {
      type: "string",
      example: "2025-01-01",
      nullable: true,
    },

    remarks: {
      type: "string",
      example: "Initial stock",
      nullable: true,
    },
  },

  required: ["organization", "product", "type", "quantity"],
},


// Update Inventory schema
UpdateInventory: {
  type: "object",
  properties: {
    batchNo: {
      type: "string",
      example: "BATCH-2024-02",
    },

    date: {
      type: "string",
      example: "2024-12-10",
    },

    transaction: {
      type: "string",
      enum: ["SALE", "PURCHASE", "RETURN", "TRANSFER"],
      example: "TRANSFER",
    },

    quantity: {
      type: "number",
      example: 120,
      minimum: 0,
    },

    reservedQuantity: {
      type: "number",
      example: 15,
      minimum: 0,
    },

    damagedQuantity: {
      type: "number",
      example: 3,
      minimum: 0,
    },

    minimumThreshold: {
      type: "number",
      example: 20,
      minimum: 10,
    },

    purchaseRate: {
      type: "number",
      example: 520,
    },

    mrpRate: {
      type: "number",
      example: 680,
    },

    storageLocation: {
      type: "string",
      example: "Rack B - Shelf 1",
    },

    warehouse: {
      type: "string",
      example: "507f1f77bcf86cd799439014",
    },

    manufactureDate: {
      type: "string",
      example: "2024-01-15",
    },

    expiryDate: {
      type: "string",
      example: "2025-01-15",
    },

    status: {
      type: "string",
      enum: ["Available", "Reserved", "Damaged", "Expired", "InTransit"],
      example: "Reserved",
    },

    remarks: {
      type: "string",
      example: "Stock reserved for order #123",
    },

    isActive: {
      type: "boolean",
      example: true,
    },

    isDeleted: {
      type: "boolean",
      example: false,
    },
  },
},

// product transaction 


// ProductList schema
ProductList: {
  type: "object",
  properties: {
    product: {
      type: "string",
      example: "507f1f77bcf86cd799439011",
      description: "Product ID",
      nullable: true,
    },

    brand: {
      type: "string",
      example: "507f1f77bcf86cd799439012",
      description: "Brand ID",
      nullable: true,
    },

    batchNo: {
      type: "string",
      example: "BATCH-001",
      nullable: true,
    },

    packageNo: {
      type: "string",
      example: "PKG-1001",
      nullable: true,
    },

    manufacturedDate: {
      type: "string",
      example: "2024-01-01",
      nullable: true,
    },

    storageLocation: {
      type: "string",
      example: "Rack A - Shelf 3",
      nullable: true,
    },

    expiryDate: {
      type: "string",
      example: "2025-01-01",
      nullable: true,
    },

    purchaseRate: {
      type: "number",
      example: 500,
      nullable: true,
    },

    mrpRate: {
      type: "number",
      example: 650,
      nullable: true,
    },

    quantity: {
      type: "number",
      example: 10,
      nullable: true,
    },

    totalAmount: {
      type: "number",
      example: 6500,
      nullable: true,
    },

    discount: {
      type: "number",
      example: 500,
      nullable: true,
    },

    tax: {
      type: "number",
      example: 650,
      nullable: true,
    },

    payableAmount: {
      type: "number",
      example: 6650,
      nullable: true,
    },

    batch: {
      type: "string",
      example: "507f1f77bcf86cd799439013",
      description: "Single inventory batch reference",
      nullable: true,
    },

    batches: {
      type: "array",
      items: {
        type: "string",
        example: "507f1f77bcf86cd799439014",
      },
      description: "Multiple inventory batch references",
      nullable: true,
    },
  },
},


// Transaction schema
Transaction: {
  type: "object",
  properties: {
    _id: {
      type: "string",
      example: "507f1f77bcf86cd799439020",
    },

    organization: {
      type: "string",
      example: "507f1f77bcf86cd799439021",
      nullable: true,
    },

    date: {
      type: "string",
      example: "2024-12-01",
      nullable: true,
    },

    vatNo: {
      type: "string",
      example: "VAT-987654",
      nullable: true,
    },

    invoiceNo: {
      type: "string",
      example: "INV-2024-001",
      nullable: true,
    },

    predefinedBillNo: {
      type: "string",
      example: "PB-1001",
      nullable: true,
    },

    type: {
      type: "string",
      enum: ["PART", "PRODUCT"],
      example: "PART",
    },

    vendor: {
      type: "string",
      example: "507f1f77bcf86cd799439022",
      nullable: true,
    },

    billingAgainst: {
      type: "string",
      example: "507f1f77bcf86cd799439023",
      nullable: true,
    },

    category: {
      type: "string",
      enum: ["SALE", "PURCHASE", "RETURN", "TRANSFER"],
      example: "SALE",
    },

    productList: {
      type: "array",
      items: {
        $ref: "#/components/schemas/ProductList",
      },
    },

    remarks: {
      type: "string",
      example: "Invoice generated successfully",
    },

    totalAmount: {
      type: "number",
      example: 10000,
    },

    discount: {
      type: "number",
      example: 500,
    },

    tax: {
      type: "number",
      example: 1300,
    },

    payableAmount: {
      type: "number",
      example: 10800,
    },

    paidAmount: {
      type: "number",
      example: 8000,
    },

    dueAmount: {
      type: "number",
      example: 2800,
    },

    transactionNo: {
      type: "string",
      example: "TXN-123456",
    },

    paymentMethod: {
      type: "string",
      enum: ["CASH", "BANK", "ONLINE"],
      example: "CASH",
    },

    paymentStatus: {
      type: "string",
      enum: ["PENDING", "PAID", "PARTIAL"],
      example: "PENDING",
    },

    bank: {
      type: "string",
      example: "507f1f77bcf86cd799439024",
      nullable: true,
    },

    productStatus: {
      type: "string",
      enum: ["PENDING", "PAID", "PARTIAL"],
      example: "PENDING",
    },

    isVatApplied: {
      type: "boolean",
      example: true,
    },

    isActive: {
      type: "boolean",
      example: true,
    },

    reseller: {
      type: "string",
      example: "507f1f77bcf86cd799439025",
      nullable: true,
    },

    createdBy: {
      type: "string",
      nullable: true,
    },

    updatedBy: {
      type: "string",
      nullable: true,
    },

    createdAt: {
      type: "string",
      format: "date-time",
    },

    updatedAt: {
      type: "string",
      format: "date-time",
    },
  },

  required: ["_id", "type", "productList", "createdAt", "updatedAt"],
},


// Create Transaction schema
CreateTransaction: {
  type: "object",
  properties: {
    organization: { type: "string" },
    date: { type: "string" },
    vatNo: { type: "string" },
    invoiceNo: { type: "string" },
    predefinedBillNo: { type: "string" },
    type: {
      type: "string",
      enum: ["PART", "PRODUCT"],
    },
    vendor: { type: "string" },
    billingAgainst: { type: "string" },
    category: {
      type: "string",
      enum: ["SALE", "PURCHASE", "RETURN", "TRANSFER"],
    },
    productList: {
      type: "array",
      items: {
        $ref: "#/components/schemas/ProductList",
      },
    },
    remarks: { type: "string" },
    totalAmount: { type: "number" },
    discount: { type: "number" },
    tax: { type: "number" },
    payableAmount: { type: "number" },
    paidAmount: { type: "number" },
    dueAmount: { type: "number" },
    transactionNo: { type: "string" },
    paymentMethod: {
      type: "string",
      enum: ["CASH", "BANK", "ONLINE"],
    },
    bank: { type: "string" },
    isVatApplied: { type: "boolean" },
    reseller: { type: "string" },
  },

  required: ["type", "productList"],
},


// Update Transaction schema
UpdateTransaction: {
  type: "object",
  properties: {
    date: { type: "string" },
    vatNo: { type: "string" },
    invoiceNo: { type: "string" },
    predefinedBillNo: { type: "string" },
    vendor: { type: "string" },
    billingAgainst: { type: "string" },
    remarks: { type: "string" },
    paidAmount: { type: "number" },
    dueAmount: { type: "number" },
    paymentMethod: {
      type: "string",
      enum: ["CASH", "BANK", "ONLINE"],
    },
    paymentStatus: {
      type: "string",
      enum: ["PENDING", "PAID", "PARTIAL"],
    },
    productStatus: {
      type: "string",
      enum: ["PENDING", "PAID", "PARTIAL"],
    },
    isActive: { type: "boolean" },
  },
},


// SystemSetting schemas
SystemSetting: {
  type: "object",
  properties: {
    _id: {
      type: "string",
      example: "507f1f77bcf86cd799439011",
      description: "System setting ID",
    },

    organization: {
      type: "string",
      example: "507f1f77bcf86cd799439012",
      description: "Organization ID reference",
    },

    currency: {
      type: "string",
      example: "NPR",
      description: "System currency code",
      nullable: true,
    },

    currencySymbol: {
      type: "string",
      example: "₹",
      description: "Currency symbol",
      nullable: true,
    },

    currencySymbolPosition: {
      type: "string",
      example: "BEFORE",
      description: "Currency symbol position (BEFORE / AFTER)",
      nullable: true,
    },

    timezone: {
      type: "string",
      example: "Asia/Kathmandu",
      description: "System timezone",
      nullable: true,
    },

    language: {
      type: "string",
      example: "en",
      description: "System language",
      nullable: true,
    },

    dateType: {
      type: "string",
      example: "AD",
      description: "Date type (AD / BS)",
      nullable: true,
    },

    dateFormat: {
      type: "string",
      example: "YYYY-MM-DD",
      description: "Date display format",
      nullable: true,
    },

    timeFormat: {
      type: "string",
      example: "HH:mm",
      description: "Time display format",
      nullable: true,
    },

    geographicaLocation: {
      type: "string",
      example: "Kathmandu, Nepal",
      description: "Geographical location",
      nullable: true,
    },

    companyMail: {
      type: "string",
      format: "email",
      example: "info@company.com",
      description: "Company email address",
      nullable: true,
    },

    mailSecret: {
      type: "string",
      example: "********",
      description: "Mail service secret / app password",
      nullable: true,
    },

    decimalSeparator: {
      type: "string",
      example: ".",
      description: "Decimal separator",
      nullable: true,
    },

    dailyTokenLimit: {
      type: "number",
      example: 100,
      description: "Daily token usage limit",
      nullable: true,
    },

    appointmentDuration: {
      type: "number",
      example: 30,
      description: "Default appointment duration (minutes)",
      nullable: true,
    },

    createdBy: {
      type: "string",
      example: "507f1f77bcf86cd799439013",
      nullable: true,
    },

    updatedBy: {
      type: "string",
      example: "507f1f77bcf86cd799439014",
      nullable: true,
    },

    createdAt: {
      type: "string",
      format: "date-time",
      example: "2024-12-01T10:00:00.000Z",
    },

    updatedAt: {
      type: "string",
      format: "date-time",
      example: "2024-12-01T11:00:00.000Z",
    },
  },

  required: ["_id", "organization", "createdAt", "updatedAt"],
},


// Create SystemSetting schema
CreateSystemSetting: {
  type: "object",
  properties: {
    organization: {
      type: "string",
      example: "507f1f77bcf86cd799439012",
    },

    currency: {
      type: "string",
      example: "NPR",
    },

    currencySymbol: {
      type: "string",
      example: "₹",
    },

    currencySymbolPosition: {
      type: "string",
      example: "BEFORE",
    },

    timezone: {
      type: "string",
      example: "Asia/Kathmandu",
    },

    language: {
      type: "string",
      example: "en",
    },

    dateType: {
      type: "string",
      example: "AD",
    },

    dateFormat: {
      type: "string",
      example: "YYYY-MM-DD",
    },

    timeFormat: {
      type: "string",
      example: "HH:mm",
    },

    geographicaLocation: {
      type: "string",
      example: "Kathmandu, Nepal",
    },

    companyMail: {
      type: "string",
      format: "email",
      example: "info@company.com",
    },

    mailSecret: {
      type: "string",
      example: "app-password",
    },

    decimalSeparator: {
      type: "string",
      example: ".",
    },

    dailyTokenLimit: {
      type: "number",
      example: 100,
    },

    appointmentDuration: {
      type: "number",
      example: 30,
    },
  },

  required: ["organization"],
},



// Update SystemSetting schema
UpdateSystemSetting: {
  type: "object",
  properties: {
    currency: {
      type: "string",
      example: "USD",
    },

    currencySymbol: {
      type: "string",
      example: "$",
    },

    currencySymbolPosition: {
      type: "string",
      example: "BEFORE",
    },

    timezone: {
      type: "string",
      example: "UTC",
    },

    language: {
      type: "string",
      example: "en",
    },

    dateType: {
      type: "string",
      example: "BS",
    },

    dateFormat: {
      type: "string",
      example: "DD-MM-YYYY",
    },

    timeFormat: {
      type: "string",
      example: "hh:mm A",
    },

    geographicaLocation: {
      type: "string",
      example: "New York, USA",
    },

    companyMail: {
      type: "string",
      format: "email",
    },

    mailSecret: {
      type: "string",
    },

    decimalSeparator: {
      type: "string",
      example: ",",
    },

    dailyTokenLimit: {
      type: "number",
      example: 200,
    },

    appointmentDuration: {
      type: "number",
      example: 45,
    },
  },
},









      // User schemas
      User: {
        type: "object",
        properties: {
          _id: {
            type: "string",
            example: "507f1f77bcf86cd799439011",
            description: "User ID",
          },
          name: {
            type: "string",
            example: "John Doe",
            description: "User name",
            maxLength: 50,
          },
          email: {
            type: "string",
            format: "email",
            example: "john.doe@example.com",
            description: "User email",
          },
          phone: {
            type: "string",
            example: "+1234567890",
            description: "User phone number",
            nullable: true,
          },
          role: {
            type: "string",
            enum: ["admin", "user", "vendor"],
            example: "user",
            description: "User role",
          },
          isActive: {
            type: "boolean",
            example: true,
            description: "Whether the user is active",
          },
          profileImage: {
            type: "string",
            example: "profile-image.jpg",
            description: "Profile image filename",
            nullable: true,
          },
          lastLogin: {
            type: "string",
            format: "date-time",
            example: "2024-01-01T00:00:00.000Z",
            description: "Last login timestamp",
            nullable: true,
          },
          createdAt: {
            type: "string",
            format: "date-time",
            example: "2024-01-01T00:00:00.000Z",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
            example: "2024-01-01T00:00:00.000Z",
          },
        },
        required: ["_id", "name", "email", "role", "isActive"],
      },
      CreateUser: {
        type: "object",
        properties: {
          name: {
            type: "string",
            example: "John Doe",
            description: "User name",
            maxLength: 50,
          },
          email: {
            type: "string",
            format: "email",
            example: "john.doe@example.com",
            description: "User email",
          },
          password: {
            type: "string",
            example: "password123",
            description: "User password",
            minLength: 6,
          },
          phone: {
            type: "string",
            example: "+1234567890",
            description: "User phone number",
            nullable: true,
          },
          role: {
            type: "string",
            enum: ["admin", "user", "vendor"],
            example: "user",
            description: "User role",
            default: "user",
          },
        },
        required: ["name", "email", "password"],
      },
      UpdateUser: {
        type: "object",
        properties: {
          name: {
            type: "string",
            example: "John Doe",
            description: "User name",
            maxLength: 50,
          },
          phone: {
            type: "string",
            example: "+1234567890",
            description: "User phone number",
            nullable: true,
          },
          role: {
            type: "string",
            enum: ["admin", "user", "vendor"],
            example: "user",
            description: "User role",
          },
          isActive: {
            type: "boolean",
            example: true,
            description: "Whether the user is active",
          },
          profileImage: {
            type: "string",
            example: "profile-image.jpg",
            description: "Profile image filename",
            nullable: true,
          },
        },
      },
    },
    responses: {
      BadRequest: {
        description: "Bad Request - Invalid input data",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Error",
            },
            example: {
              success: false,
              message: "Invalid input data",
              error: {
                field: "name",
                message: "Name is required",
              },
            },
          },
        },
      },
      Unauthorized: {
        description: "Unauthorized - Authentication required",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Error",
            },
            example: {
              success: false,
              message: "Authentication required",
            },
          },
        },
      },
      Forbidden: {
        description: "Forbidden - Insufficient permissions",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Error",
            },
            example: {
              success: false,
              message: "Insufficient permissions",
            },
          },
        },
      },
      NotFound: {
        description: "Not Found - Resource not found",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Error",
            },
            example: {
              success: false,
              message: "Resource not found",
            },
          },
        },
      },
      InternalServerError: {
        description: "Internal Server Error",
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Error",
            },
            example: {
              success: false,
              message: "Internal server error",
            },
          },
        },
      },
    },
    parameters: {
      PageParam: {
        name: "page",
        in: "query",
        description: "Page number for pagination",
        required: false,
        schema: {
          type: "integer",
          minimum: 1,
          default: 1,
        },
      },
      LimitParam: {
        name: "limit",
        in: "query",
        description: "Number of items per page",
        required: false,
        schema: {
          type: "integer",
          minimum: 1,
          maximum: 100,
          default: 20,
        },
      },
      IncludeInactiveParam: {
        name: "includeInactive",
        in: "query",
        description: "Include inactive items in results",
        required: false,
        schema: {
          type: "boolean",
          default: false,
        },
      },
      SearchParam: {
        name: "search",
        in: "query",
        description: "Search term for filtering results",
        required: false,
        schema: {
          type: "string",
        },
      },
      CategoryParam: {
        name: "category",
        in: "query",
        description: "Category ID for filtering products",
        required: false,
        schema: {
          type: "string",
        },
      },
      DaysParam: {
        name: "days",
        in: "query",
        description: "Number of days for expiring products filter",
        required: false,
        schema: {
          type: "integer",
          minimum: 1,
          default: 30,
        },
      },
    },
  },
  tags: [
    {
      name: "System",
      description: "System health and status operations",
    },
    {
      name: "Authentication",
      description: "User authentication and authorization operations",
    },
   {
      name: "Users",
      description: "User management operations",
    },
   {
      name: "Notification",
      description: "Notifications integration operations",
    },
    {
      name: "Categories",
      description: "Category management operations",
    },
    {
      name: "ProductBrand",
      description: "Product brands management operations",
    },
    {
      name: "Products",
      description: "Product management operations",
    },
    {
      name: "Inventory",
      description: "Product Inventory operations",
    },
    {
      name: "Transaction",
      description: "Product transactions operations",
    },
    {
      name: "Inquiry",
      description: "Inquiry & Ticket management operations",
    },
    {
      name: "SystemSetting",
      description: "System settings management operations",
    },
 

  ],
};

export const swaggerSpec = swaggerJsdoc({
  definition: swaggerDefinition,

  // 🔥 THIS IS THE MOST IMPORTANT PART
  apis: [
    isProd
      ? path.join(__dirname, "../**/*.js") // PROD (dist)
      : path.join(__dirname, "../**/*.ts"), // LOCAL (src)
  ],
});

export default swaggerSpec;
