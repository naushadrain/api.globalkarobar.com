import { model, Schema } from "mongoose";
import {  ISystemSetting } from "../../types/setting/device.types";
import constants from "../../constants";


const systemSettingSchema = new Schema<ISystemSetting>({
  organization: { type: Schema.Types.ObjectId, ref: constants.DB.ORGANIZATION, required: true },
  currency: { type: String, required: false  },
  timezone: { type: String, required: false  },
  dateType: { type: String, required: false  },
  geographicaLocation: { type: String, required: false  },
  timeFormat: { type: String, required: false  },
  dateFormat: { type: String, required: false  },
  language: { type: String, required: false  },
  currencySymbol: { type: String, required: false  },
  currencySymbolPosition: { type: String, required: false  },
  companyMail: { type: String, required: false  },
  mailSecret: { type: String, required: false  },
  decimalSeparator: { type: String, required: false  },

  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);


const SystemSettingModel = model<ISystemSetting>(constants.DB.SYSTEMSETTING, systemSettingSchema);

export{
  SystemSettingModel
}