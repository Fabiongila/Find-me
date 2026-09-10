import { LocationValue } from "./location.types";
import { MissingPersonListItem } from "./missing.types";

export type FoundStatus = "found_active" | "identified" | "reunited" | "closed" | "rejected";
export type AgeBracket = "child" | "teen" | "adult" | "elderly";
export type PhysicalState = "healthy" | "disoriented" | "needs_medical_care" | "communicates_clearly";
export type ShelterStatus = "with_finder" | "police_or_shelter" | "hospital";

export interface FoundPersonPhoto {
  id: number;
  image: string;
  is_primary: boolean;
  created_at: string;
}

export interface FoundPersonListItem {
  id: number;
  display_name: string;
  sex: string;
  age_bracket: AgeBracket;
  approximate_age: number | null;
  status: FoundStatus;
  found_at: string;
  primary_photo: string | null;
  location: LocationValue;
  share_count: number;
  created_at: string;
  created_by: number;
}

export interface FoundPersonDetail extends FoundPersonListItem {
  clothing_description: string;
  physical_state: PhysicalState[];
  additional_info: string;
  shelter_status: ShelterStatus;
  photos: FoundPersonPhoto[];
  identified_at: string | null;
  reunited_at: string | null;
  closed_at: string | null;
  closing_message: string;
}

export interface CreateFoundPersonInput {
  stated_name?: string;
  sex?: string;
  age_bracket: AgeBracket;
  approximate_age?: number;
  found_at: string;
  clothing_description?: string;
  physical_state?: PhysicalState[];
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
  shelter_status: ShelterStatus;
  commitment_confirmed: boolean;
}

export interface MatchSignals {
  distance_km: number;
  days_between: number;
  same_province: boolean;
}

export interface CandidateMatch {
  missing_person: MissingPersonListItem;
  match_signals: MatchSignals;
}
