import { model, Schema } from "mongoose";
import { 
  INotification,
} from "../../types/common/notification.types";

import constants from "../../constants";
const notificationSchema = new Schema<INotification>({
  date: { type: String, required: false  },
  title: { type: String, required: false },
  body: { type: String, required: false },
  type: { type: String, required: false },
  key1: { type: String, required: false },
  key2: { type: String, required: false },
  key3: { type: String, required: false },
  user: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  concernedUser1: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  isRead: { type: Boolean, default: false },

  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const NotificationModel = model<INotification>(constants.DB.NOTIFICATION, notificationSchema);

export {
  NotificationModel
}
