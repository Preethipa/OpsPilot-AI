
import api from "./api";

export type AssetStatus =
  | "active"
  | "under_maintenance"
  | "inactive"
  | "retired";

export interface Asset {
  _id: string;
  assetName: string;
  assetCode: string;
  customer:
    | string
    | {
        _id: string;
        customerName: string;
        companyName?: string;
      };
  category: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  location?: string;
  status: AssetStatus;
}

interface AssetResponse {
  success: boolean;
  count: number;
  assets: Asset[];
}

const ASSET_URL = "/assets";

const assetService = {
  getAssets: async (): Promise<Asset[]> => {
    const response = await api.get<AssetResponse>(ASSET_URL);

    return response.data.assets;
  },

  deleteAsset: async (id: string): Promise<void> => {
    await api.delete(`${ASSET_URL}/${id}`);
  },
};

export default assetService;
