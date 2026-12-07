import { Category } from "./search-data";

export interface ProposalResponse {
    proposal: Proposal;
}

export interface Proposal {
    about: string;
    created: string;
    customer_email: string;
    end_date: string;
    id: number;
    lat: string;
    lng: string;
    location: string;
    price: string;
    secret_key: string;
    start_date: string;
    status: string;
    updated: string;
    category:Category
}
