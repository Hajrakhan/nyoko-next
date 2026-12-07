import { FunnelModel } from "../models/package-model";
import { Category } from "../models/search-data";
import { ApiService } from "../utils/functions/api_manager";

export class PackageService extends ApiService {

    static async getCategories(): Promise<Category[]> {
        try {
          const response = await ApiService.fetchWithAuth(`/booking/catagory/`, {
            method:"GET",
          });
    
          if (!response.ok) {
            throw new Error('Failed to fetch photographers');
          }
    
          return await response.json();
        } catch (error) {
          console.error('Error searching photographers:', error);
          throw error;
        }
      }
      static async getFunnelById(slug: string): Promise<FunnelModel | null> {
        try {
          
          const response = await this.fetchWithAuth(`/get_funnel_page/?slug=${slug}`, {
            method: 'GET'
          });

          if (!response.ok) {
            console.error('Failed to fetch funnel:', response.status, response.statusText);
            return null;
          }
    
          const data = await response.json();
          return data;
        } catch (error) {
          console.error('Error fetching package:', error);
          return null;
        }
      }
}