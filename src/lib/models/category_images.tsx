import { Category } from "./search-data";

export interface CategoryImagesModel {
  id: number;
  file: FileModel;
  category?: Category;
  is_bookmarked?: boolean;
}

export interface FileModel {
  file: string;
  id: number;
  thumbnail?: string;
  type?: string;
  user?: number;
  credits?: string;
  metadata?: {
    credit?: string;
    [key: string]: string | number | boolean | undefined;
  };
  date_created
: string;
date_updated
: string;
description
: string;
duration
: number
file_size
: number;
is_active
: 
boolean;location
: 
number
location_id
: 
number;
location_name
: 
string;
status
: string;
thumbnail_url
: string;
title
: string;

video_file
: string;
video_url
: string;
views_count
: 
number;
}
