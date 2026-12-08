import { model, Schema } from "mongoose";
import { 
  IInventory,
  IWarehouse
} from "../../types/inventory/inventory.types";
import constants from "../../constants";

const inventorySchema = new Schema<IInventory>({
    organization: { type: Schema.Types.ObjectId, ref: constants.DB.ORGANIZATION, required: true },
    product: { type: Schema.Types.ObjectId, ref: constants.DB.PRODUCT, required: true },
    batchNo: { type: String, required: false },
    date: { type: String, required: false },
    transaction: { 
      type: String, 
      enum: constants.TRANSACTIONTYPE,
      default: 'SALE',
      required: false
     },
    size: { type: String, required: false },
    color: { type: String, required: false },
    quantity: { type: Number, required: true, min: 0 },
    reservedQuantity: { type: Number, default: 0, min: 0 },
    damagedQuantity: { type: Number, default: 0, min: 0 },
    minimumThreshold: { type: Number, default: 10, min: 10 },
    purchaseRate: { type: Number, default: 0 }, 
    mrpRate: { type: Number, default: 0 },
    storageLocation: {
      type: String,
      required: false,
      trim: true,
    },
    warehouse: { type: Schema.Types.ObjectId, ref: constants.DB.WAREHOUSE, required: false },
    expiryDate: { type: String, required: false },
    manufactureDate: { type: String, required: false },
    status: {
      type: String,
      enum: ["Available", "Reserved", "Damaged", "Expired", "InTransit"],
      default: "Available",
    },
    remarks: { type: String,  required: false },
    isDeleted:{type: Boolean, default: false},

    isActive:{type: Boolean, default: true},
    createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const warehouseSchema = new Schema<IWarehouse>({
  organization: { type: Schema.Types.ObjectId, ref: constants.DB.ORGANIZATION, required: true },
  address: { type: String, required: false  },
  type:{ type: String, enum:constants.PRODUCTTYPE, default:"PART", required: true },
  name: { type: String, required: false  },
  number: { type: String, required: false  },
  
  isActive: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const InventoryModel = model<IInventory>(constants.DB.INVENTORY, inventorySchema);
const WareHouseModel = model<IWarehouse>(constants.DB.WAREHOUSE, warehouseSchema);

export{
    InventoryModel,
    WareHouseModel
  }
