export interface LocationInput {
  latitude: number;
  longitude: number;
  address?: string;
  province: string;
  municipality: string;
  neighborhood?: string;
  is_exact_public?: boolean;
}

export interface LocationValue {
  id?: number;
  latitude: number | null;
  longitude: number | null;
  address: string;
  province: string;
  municipality: string;
  neighborhood: string;
  is_exact_public?: boolean;
}
