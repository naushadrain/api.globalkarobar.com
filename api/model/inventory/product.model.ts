import { model, Schema } from "mongoose";
import { 
  IProductCategory,
  IProductBrand,
  IProduct,
  ISpecifiation,
  IImages,
  IReviewList
} from "../../types/inventory/inventory.types";
import constants from "../../constants";

const baseOptions = {
  timestamps: true,
  versionKey: false,
};

const productCategory = new Schema<IProductCategory>({
  name: { type: String, required: true },
  logo: { type: String, required: false },
  slug: { type: String, required: false },
  details: { type: String, required: false },
  parentCategory: { type: Schema.Types.ObjectId, ref: constants.DB.PRODUCTCATEGORY, required: false },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
}, baseOptions);

const productBrand = new Schema<IProductBrand>({
  category: { type: Schema.Types.ObjectId, ref: constants.DB.PRODUCTCATEGORY },
  name: { type: String, required: true },
  logo: { type: String, required: false },
  details: { type: String, required: false },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
}, baseOptions);

// Specification embedded sub-schema
const specification = new Schema<ISpecifiation>({
  key: { type: String, required: true },
  value: { type: String, required: true },
  unit: { type: String }, 
});

const images = new Schema<IImages>({
  code: { type: String, required: false },
  sizesAvailable: { type: [String] , default:["L"], required: false },
  image: { type: String, required: false },
});

const productSchema = new Schema<IProduct>({
  organization: { type: Schema.Types.ObjectId, ref: constants.DB.ORGANIZATION, required: true },
  category: { type: Schema.Types.ObjectId, ref: constants.DB.PRODUCTCATEGORY },
  brand: { type: Schema.Types.ObjectId, ref: constants.DB.PRODUCTBRAND },
  differenciator: { type: String, required: true },
  productName: { type: String, required: true },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  productCode: { type: String, required: true, unique: true },
  barcode: { type: String },
 

  unitOfMeasure: { type: String, required: false },
  visitCount: { type: Number, default: 0 },
  minimumOrderQuantity: { type: Number, default: 0 },
  oldRate: { type: Number, default: 0 },
  mrpRate: { type: Number, default: 0 },
  totalSold: { type: Number, default: 0 },
  stockCount: { type: Number, default: 0 },
  offer: { type: Number, default: 0 },
  rating: { type: Number, default: 5 },
  totalReviews: { type: Number, default: 5 },
  valiedUpto: { type: String, required:false },
  priceAfterOffer: { type: Number, default: 0 },

  details: { type: String },
  images: [images],
  specifications: [specification],

  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
}, baseOptions);


// Indexes
productSchema.index({ productCode: 1 }, { unique: true });
productSchema.index({ productName: "text", details: "text" });



const reviewsList = new Schema<IReviewList>(
  {
    product: { type: Schema.Types.ObjectId, ref: constants.DB.PRODUCT },
    reviewerRating: { type: Number, required:false },
    comment: { type: String, required: false },
    createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);


const ProductCategoryModel = model<IProductCategory>(constants.DB.PRODUCTCATEGORY, productCategory);
const ProductBrandModel = model<IProductBrand>(constants.DB.PRODUCTBRAND, productBrand);
const ProductModel = model<IProduct>(constants.DB.PRODUCT, productSchema);
const ReviewModel = model<IReviewList>(constants.DB.REVIEW, reviewsList);

export {
  ProductCategoryModel,
  ProductBrandModel,
  ProductModel,
  ReviewModel
};
