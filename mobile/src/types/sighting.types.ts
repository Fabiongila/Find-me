export interface Sighting {
  id: number;
  missing_person: number | null;
  found_person: number | null;
  description: string;
  location_description: string;
  seen_at: string;
  photo: string | null;
  reporter_name: string;
  contact_phone: string;
  created_at: string;
}

export interface CreateSightingInput {
  missing_person?: number;
  found_person?: number;
  description: string;
  location_description: string;
  seen_at: string;
  contact_phone?: string;
}
