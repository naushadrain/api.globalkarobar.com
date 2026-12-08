import Logger from "../../utils/logUtils";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import {IGeminiOptions, IMessage, generateContent} from "../utilities/geminiModel"

const geminiController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IGeminiOptions;
      const result = await generateContent(data);
      return formatResponse(
        res,
        201,
        true,
        "Requested to OpenAI",
        result
      );
    } catch (error) {
      Logger.error("Request error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Request",
        error
      );
    }
  },
};

export { 
  geminiController,
 };
