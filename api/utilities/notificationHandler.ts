import { admin } from "../../config/firebaseAdmin";
import constants from "../constants";
 interface IDetails {
  type: string;
  concernedUser: string;
  concernedUser1?: string;
  date?: string;
  key1?: string;
  key2?: string;
  key3?: string;
}
 interface IFirebase {
  token: string;
  notification: {
    title: string;
    body: string;
  };
  data: {
    type: string;
  };
}

const predefinedMessage = (details: IDetails): string => {
  const { type, concernedUser, concernedUser1, date, key1, key2, key3 } = details;

  const templates: Record<string, string> = {
    // Order Notifications
   [constants.NotificationType.ORDERPLACED]:
   `Hi ${concernedUser}, your order #${key1} has been placed successfully on ${date}. 
     We are processing it and will notify you once it is shipped. Thank you for shopping with us!`,

    [constants.NotificationType.ORDERSHIPPED]: 
      `Hi ${concernedUser}, great news! Your order #${key1} has been shipped on ${date}. You can track your package using tracking ID ${key2}.`,

    [constants.NotificationType.ORDERDELIVERED]: 
      `Hi ${concernedUser}, your order #${key1} has been successfully delivered. We hope you enjoy your purchase!`,

    [constants.NotificationType.ORDERCANCELLED]: 
      `Hi ${concernedUser}, your order #${key1} has been cancelled. If this wasn't intended, please contact our support team.`,

    [constants.NotificationType.ORDERRETURNED]: 
      `Hi ${concernedUser}, your return request for order #${key1} has been received. Our team will review it and update you shortly.`,

    // Offer / Promotion Notification
    [constants.NotificationType.NEWSTOCKOFFER]: 
      `Hi ${concernedUser}, ${key3} special offer alert! ${key1} is now available at ${key2}. Offer valid until ${date}. Don't miss out!`,
  };

  return templates[type] || `Notification type "${type}" not recognized.`;
};


const predefinedTitle = (details: IDetails): string => {
  const { type } = details;

  const templates: Record<string, string> = {
    [constants.NotificationType.ORDERPLACED]: "🛒 Order Placed Successfully",
    [constants.NotificationType.ORDERSHIPPED]: "📦 Order Shipped",
    [constants.NotificationType.ORDERDELIVERED]: "✅ Order Delivered",
    [constants.NotificationType.ORDERCANCELLED]: "❌ Order Cancelled",
    [constants.NotificationType.ORDERRETURNED]: "↩️ Return Request Received",
    [constants.NotificationType.NEWSTOCKOFFER]: "🔥 Special Offer Just for You",
  };

  return templates[type] || `🔔 System Notification`;
};


const firebaseMessage = async (message: IFirebase): Promise<string | null> => {
  try {
    const result = await admin.messaging().send({
      token: message.token,
      notification: message.notification,
      data: message.data,
    });
    return result;
  } catch (error) {
    console.error("Firebase send error:", error);
    return null; 
  }
};

export {
  IDetails,
  IFirebase,
  firebaseMessage,
  predefinedTitle,
  predefinedMessage

}
