import { model, Schema } from "mongoose";
import {IService,  IPlan, ISubscription } from "../../types/subscription/subscription.types";
import constants from "../../constants";

const serviceSchema = new Schema<IService>({
  service: { type: String, required: false  },
  description: { type: String, required: false },
  logo: { type: String, required: false },
  serviceCost: { type: Number, required: false  },
  status: { type: String, enum:constants.SERVICE_STATUS, default:constants.SERVICE_STATUS[0], required: false  },
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const planSchema = new Schema<IPlan>({
  plan: { type: String, required: false  },
  description: { type: String, required: false  },
  duration: { type: Number, required: false  },
  services: [{ type: Schema.Types.ObjectId, ref: constants.DB.SERVICE }],
  totalCost: { type: Number, required: false  },
  vat: { type: Number, required: false  },
  afterVatCost: { type: Number, required: false  },
  locations: { type: [String], required: false  },
  status: { type: String, enum:constants.SUBSCIRPTION_PLAN_STATUS, default:constants.SUBSCIRPTION_PLAN_STATUS[0], required: false  },
  
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const subsciptionSchema = new Schema<ISubscription>({
  plan: { type: Schema.Types.ObjectId, ref: constants.DB.PLAN },
  user: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  addressDetails: {
      address: { type: String, required: false },
      coordinates: {type: [Number]},
  },
  subscriptionDetails: {
    totalCost: { type: Number, required: false  },
    subscribedDate: { type: String, required: false  },
    expiryDate: { type: String, required: false  },
  },
  planCancellationRequest: {
    requestedDate: { type: String, required: false  },
    reasonForCancellation: { type: String, required: false  },
  },
  planUpgradation: {
    requestedDate: { type: String, required: false  },
    planSelected: { type: Schema.Types.ObjectId, ref: constants.DB.PLAN },
  },
  daysRemaining: { type: Number, required: false  },
  status: { type: String, enum:constants.SUBSCIRPTION_PLAN_STATUS, default:constants.SUBSCIRPTION_PLAN_STATUS[0], required: false  },
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const ServiceModel = model<IService>(constants.DB.SERVICE, serviceSchema);
const PlanModel = model<IPlan>(constants.DB.PLAN, planSchema);
const SubscriptionModel = model<ISubscription>(constants.DB.SUBSCRIPTION, subsciptionSchema);

export {
    ServiceModel,
    PlanModel,
    SubscriptionModel
}