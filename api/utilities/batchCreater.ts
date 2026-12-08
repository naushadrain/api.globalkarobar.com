import { CounterModel } from "../model/common/batchNo.model";

const getNextSequence = async (name: string) => {
  const counter = await CounterModel.findOneAndUpdate(
    { name },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return counter.seq;
};

export{
    getNextSequence
}
