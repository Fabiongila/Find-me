export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Envelope<T> {
  success: boolean;
  message: string;
  data: T;
}
