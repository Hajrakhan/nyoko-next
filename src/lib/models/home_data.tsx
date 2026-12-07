import { Category } from "./search-data";

export interface homeData {
   "count": number,
    "next": string,
    "previous": string,
    "results": PortfolioImageHome[]

}
export interface PortfolioImageHome {
        "id": number,
        "user"?: number,
        "type"?: string,
        "file": string,
        "thumbnail"?: string,
        "details"?: string,
        "featured"?: boolean,
        "tags"?: string[],
        "date_created"?: string,
        "category"?: Category,
        "is_bookmarked"?: boolean
    }

