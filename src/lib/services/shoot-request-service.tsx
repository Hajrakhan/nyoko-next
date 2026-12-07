import { ApiService } from "../utils/functions/api_manager";
import { ShootRequest, Bid } from "../models/shoot-request";

export class ShootRequestService extends ApiService {
    static async createShootRequest(
        title: string,
        description: string,
        categoryId: number,
        location: string,
        lat: string,
        lng: string,
        shootDate: Date,
        shootTime: string,
        duration: number,
        budgetMin: number,
        budgetMax: number
    ): Promise<ShootRequest> {
        try {
            const response = await ApiService.fetchWithAuth('/shoot-requests/', {
                method: 'POST',
                body: JSON.stringify({
                    title,
                    description,
                    category_id: categoryId,
                    location,
                    lat,
                    lng,
                    shoot_date: shootDate,
                    shoot_time: shootTime,
                    duration,
                    budget_range: {
                        min: budgetMin,
                        max: budgetMax
                    }
                })
            });

            if (!response.ok) {
                throw new Error('Failed to create shoot request');
            }

            return await response.json();
        } catch (error) {
            console.error('Error creating shoot request:', error);
            throw error;
        }
    }

    static async getShootRequests(status?: 'OPEN' | 'CLOSED' | 'AWARDED'): Promise<ShootRequest[]> {
        try {
            const url = status ? `/shoot-requests/?status=${status}` : '/shoot-requests/';
            const response = await ApiService.fetchWithAuth(url, {
                method: 'GET'
            });

            if (!response.ok) {
                throw new Error('Failed to fetch shoot requests');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching shoot requests:', error);
            throw error;
        }
    }

    static async submitBid(
        shootRequestId: number,
        price: number,
        proposal: string,
        portfolioSamples: string[]
    ): Promise<Bid> {
        try {
            const response = await ApiService.fetchWithAuth('/bids/', {
                method: 'POST',
                body: JSON.stringify({
                    shoot_request_id: shootRequestId,
                    price,
                    proposal,
                    portfolio_samples: portfolioSamples
                })
            });

            if (!response.ok) {
                throw new Error('Failed to submit bid');
            }

            return await response.json();
        } catch (error) {
            console.error('Error submitting bid:', error);
            throw error;
        }
    }

    static async getBidsForRequest(shootRequestId: number): Promise<Bid[]> {
        try {
            const response = await ApiService.fetchWithAuth(`/shoot-requests/${shootRequestId}/bids/`, {
                method: 'GET'
            });

            if (!response.ok) {
                throw new Error('Failed to fetch bids');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching bids:', error);
            throw error;
        }
    }

    static async selectBid(bidId: number): Promise<ShootRequest> {
        try {
            const response = await ApiService.fetchWithAuth(`/bids/${bidId}/select/`, {
                method: 'POST'
            });

            if (!response.ok) {
                throw new Error('Failed to select bid');
            }

            return await response.json();
        } catch (error) {
            console.error('Error selecting bid:', error);
            throw error;
        }
    }
} 