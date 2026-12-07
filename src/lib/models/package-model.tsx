import { FileModel } from "./category_images";
import { Category } from "./search-data";

        export interface FunnelModel {
          id: number,
          category:Category;
          experience: ExperiencceModel;
          review_section: ReviewsModel;
          featured_image:FileModel;
          slug:string
          title:string;
          description:string;
          featured_title	:string;
          featured_description	:string;
          image_section_heading	:string;
          image_section_description	:string;
          footer_heading	:string;
          footer_description	:string;
          created_at:string;
          updated_at:string;
          cover_image	:FileModel;
          
          }
          export interface ReviewsModel {
            
              "id": number,
              "reviews": ReviewModel[]
              "title": string;
              "description": string

          }
          export interface ReviewModel{


            "id": number,

              "name":string
              "review": string
              "stars": number,
              "review_section": number
          }
          export interface ExperiencceModel {
            id: number,
            title: string;
            description: string;
            funnel: number;
            cards: ExperiencceCardsmodel[]
          }
          export interface ExperiencceCardsmodel {

        
              "id": number,
              "heading": string,
              "body": string;
                 "icon": string
              "funnel_experience": number
            }
          