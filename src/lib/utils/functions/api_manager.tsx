// services/bookmarkService.ts

import envConsts from "@/lib/utils/constants/env";
import { AuthTokenService } from "@/lib/services/auth_service";

export class ApiService {
   static async fetchWithAuth(endpoint: string, options: RequestInit) {
    const token = AuthTokenService.getToken();
    return fetch(`${envConsts.BASE_URL}${envConsts.API_VERSION}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    });
  }
  static async fetchWithoutAuth(endpoint: string, options: RequestInit) {
    
    return fetch(`${envConsts.BASE_URL}${envConsts.API_VERSION}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  }

}

