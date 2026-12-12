
import Counter from "../models/Counter";
import Asset from "../models/Asset";

const COUNTER_ID = "assetCode";

export const generateAssetCode = async (): Promise<string> => {
  // Find the highest existing automatically generated asset code.
  const latestAsset = await Asset.findOne({
    assetCode: /^AST-\d+$/i,
  })
    .sort({ assetCode: -1 })
    .select("assetCode")
    .lean();

  const highestExistingSequence = latestAsset?.assetCode
    ? Number(latestAsset.assetCode.replace(/^AST-/i, ""))
    : 0;

  // Initialize the counter if it doesn't exist.
  try {
    await Counter.updateOne(
      { _id: COUNTER_ID },
      {
        $setOnInsert: {
          sequence: highestExistingSequence,
        },
      },
      { upsert: true }
    );
  } catch (error: unknown) {
    // Another concurrent request may have initialized the counter.
    const mongoError = error as { code?: number };

    if (mongoError.code !== 11000) {
      throw error;
    }
  }

  // Atomically increment the counter.
  const counter = await Counter.findOneAndUpdate(
    { _id: COUNTER_ID },
    { $inc: { sequence: 1 } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  if (!counter) {
    throw new Error("Unable to generate asset code.");
  }

  return `AST-${String(counter.sequence).padStart(4, "0")}`;
};
