
import api from "./api";

export type AssetStatus =
  | "active"
  | "under_maintenance"
  | "inactive"
  | "retired";

export interface AssetCustomer {
  _id: string;
  customerName: string;
  companyName?: string;
  email?: string;
  phone?: string;
}

export interface AssetTechnician {
    _id: string;
    name: string;
    email?: string;
}

export interface Asset {
  _id: string;
  assetName: string;
  assetCode: string;
  customer: string | AssetCustomer;
  category: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  purchaseDate?: string;
  warrantyExpiry?: string;
  location?: string;
  description?: string;
  status: AssetStatus;
  createdBy?: string | { _id: string; name: string; email?: string };
  createdAt: string;
  updatedAt: string;
  assignedTechnician?: string | AssetTechnician | null;
}

export interface AssetPayload {
  assetName: string;
  customer: string;
  category: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  purchaseDate?: string;
  warrantyExpiry?: string;
  location?: string;
  description?: string;
  assignedTechnician?: string | null;
}

interface AssetResponse {
  success: boolean;
  count?: number;
  message?: string;
  assets?: Asset[];
  asset?: Asset;
}

const ASSET_URL = "/assets";

const assetService = {
  getAssets: async (): Promise<Asset[]> => {
    const response = await api.get<AssetResponse>(ASSET_URL);
    return response.data.assets || [];
  },

  getAssetById: async (id: string): Promise<Asset> => {
    const response = await api.get<AssetResponse>(`${ASSET_URL}/${id}`);
    if (!response.data.asset) {
      throw new Error("Asset details not found.");
    }
    return response.data.asset;
  },

  createAsset: async (payload: AssetPayload): Promise<Asset> => {
    const response = await api.post<AssetResponse>(ASSET_URL, payload);
    if (!response.data.asset) {
      throw new Error("Unable to create asset.");
    }
    return response.data.asset;
  },

  updateAsset: async (
    id: string,
    payload: Partial<AssetPayload>
  ): Promise<Asset> => {
    const response = await api.put<AssetResponse>(
      `${ASSET_URL}/${id}`,
      payload
    );
    if (!response.data.asset) {
      throw new Error("Unable to update asset.");
    }
    return response.data.asset;
  },

  updateAssetStatus: async (
    id: string,
    status: AssetStatus
  ): Promise<Asset> => {
    const response = await api.patch<AssetResponse>(
      `${ASSET_URL}/${id}/status`,
      { status }
    );
    if (!response.data.asset) {
      throw new Error("Unable to update asset status.");
    }
    return response.data.asset;
  },

  deleteAsset: async (id: string): Promise<void> => {
    await api.delete(`${ASSET_URL}/${id}`);
  },
};

export default assetService;
