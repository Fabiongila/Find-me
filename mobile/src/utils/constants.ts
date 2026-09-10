// Ponto único de configuração do URL da API. Em desenvolvimento com o Expo Go
// num telemóvel físico, "localhost" resolve para o próprio telemóvel — troque
// para o IP da máquina que corre o backend (ex: EXPO_PUBLIC_API_URL=http://192.168.1.10:8000/api/v1).
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export const ACCESS_TOKEN_KEY = "findme.access_token";
export const REFRESH_TOKEN_KEY = "findme.refresh_token";
