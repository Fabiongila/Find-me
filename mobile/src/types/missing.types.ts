import { LocationValue } from "./location.types";

export type MissingStatus = "active" | "located" | "closed" | "rejected";
export type Sex = "female" | "male" | "unspecified";

export interface MissingPersonPhoto {
  id: number;
  image: string;
  is_primary: boolean;
  created_at: string;
}

export interface MissingPersonListItem {
  id: number;
  full_name: string;
  age: number;
  sex: Sex;
  status: MissingStatus;
  disappeared_at: string;
  primary_photo: string | null;
  location: LocationValue;
  share_count: number;
  created_at: string;
  created_by: number;
}

export interface MissingPersonDetail extends MissingPersonListItem {
  nickname: string;
  physical_description: string;
  clothing_description: string;
  additional_info: string;
  photos: MissingPersonPhoto[];
  located_at: string | null;
  closed_at: string | null;
  closing_message: string;
}

export interface CreateMissingPersonInput {
  full_name: string;
  age: number;
  nickname?: string;
  sex?: Sex;
  disappeared_at: string;
  physical_description?: string;
  clothing_description?: string;
  additional_info?: string;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
    province: string;
    municipality: string;
    neighborhood?: string;
    is_exact_public?: boolean;
  };
}
