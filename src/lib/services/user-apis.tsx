import { AuthTokenService } from "@/lib/services/auth_service";
import { ApiService } from '@/lib/utils/functions/api_manager';
import appTexts from '@/lib/utils/constants/const-texts';
import { UserProfile } from "../models/user";
import { LikedPhotos } from "../models/liked-phtoso";
import { CategoryImagesModel } from "../models/category_images";
import { ProfileModel } from "../models/profile-model";
import envConsts from "../utils/constants/env";

interface BookmarkResponse {
  success: boolean;
  message: string;
}

export class UserService extends ApiService {

  static async getProfile(): Promise<ProfileModel> {
    const response = await ApiService.fetchWithAuth('/user/profile/', {
      method: 'GET',
    });
    return await response.json();
  }
  static async uploadProfilePhoto(file: File): Promise<string> {
    try {
      const token = AuthTokenService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }
  
      const formData = new FormData();
      formData.append('profile_photo', file);
      
      // Use /user/cover/ endpoint as per Flutter implementation
      const response = await fetch(`${envConsts.BASE_URL}${envConsts.API_VERSION}/user/profilepic/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type header - let browser set it with boundary for FormData
        },
        body: formData,
      });
      
      // Check if status is 200 (as per Flutter implementation)
      if (response.status === 200) {
        // Refresh profile to get updated cover photo URL
        const profile = await this.getProfile();
        return profile.cover_photo || '';
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.detail || 'Failed to upload cover photo');
      }
    } catch (error) {
      console.error('Error uploading cover photo:', error);
      throw error;
    }
  }
  static async uploadCoverPhoto(file: File): Promise<string> {
    try {
      const token = AuthTokenService.getToken();
      if (!token) {
        throw new Error('Authentication required');
      }
  
      const formData = new FormData();
      formData.append('cover_photo', file);
      
      // Use /user/cover/ endpoint as per Flutter implementation
      const response = await fetch(`${envConsts.BASE_URL}${envConsts.API_VERSION}/user/cover/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          // Don't set Content-Type header - let browser set it with boundary for FormData
        },
        body: formData,
      });
      
      // Check if status is 200 (as per Flutter implementation)
      if (response.status === 200) {
        // Refresh profile to get updated cover photo URL
        const profile = await this.getProfile();
        return profile.cover_photo || '';
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.detail || 'Failed to upload cover photo');
      }
    } catch (error) {
      console.error('Error uploading cover photo:', error);
      throw error;
    }
  }
  static async getMyProfile(): Promise<ProfileModel> {
    try {
      const response = await this.fetchWithAuth(`/user/profile/`, {
        method: 'GET'
      });
      console.log(response)
      if (!response.ok) {
        throw new Error('Failed to fetch photographers');
      }

      return await response.json();
    } catch (error) {
      console.error('Error searching photographers:', error);
      throw error;
    }
  }
  static async getImages(categoryId: string, page: number, ): Promise<CategoryImagesModel[]> {
    try {
      console.log("categoryId is: ",categoryId)
      let url='/files/category-files/?';
      if(categoryId)
        url+=`category_name=${categoryId}`;
      if(page)
        url+=`&page=${page}`;
      const response = await ApiService.fetchWithAuth(url, {
        method:"GET",
      });

      if (!response.ok) {
        throw new Error('Failed to fetch photographers by category');
      }

      return await response.json();
    } catch (error) {
      console.error('Error searching photographers by category:', error);
      throw error;
    }
  }

  static async searchByUserName(searchTerm: string): Promise<UserProfile[]> {
    try {
      const response = await this.fetchWithAuth(`/search/photographer/searched/${searchTerm}?name=${searchTerm}`, {
        method: 'GET'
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

  static async getLikedPhotos(page: number): Promise<LikedPhotos> {
    try {
      const response = await this.fetchWithAuth(`/files/my-bookmarks/?page=${page}`, {
        method: 'GET'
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

  static async toggleBookmark(fileId: number): Promise<BookmarkResponse> {
    try {
     
      const response = await this.fetchWithAuth('/files/bookmark-picture/', {
        method: 'POST',
        body: JSON.stringify({
          "file_id": fileId
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        return {
          success: false,
          message: errorData.message || 'Failed to like image'
        };
      }
      const data = await response.json();
      return {
        success: true,
        message: data.message || 'Image liked'
      };

    } catch (error) {
      console.error('Error liking image:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'An unknown error occurred'
      };
    }
  }
  
  // lib/services/checkApproval.ts

 static checkApproval = async (): Promise<string> => {
  try {
    const response = await ApiService.fetchWithAuth('/user/request/approval/', {
      method: 'GET',
   
    });
    const decodedJson = await response.json();

    if (response.status === 200) {
      if (decodedJson.hasOwnProperty('approved')) {
        return decodedJson['approved'] ? 'approved' : 'not approved';
      } else {
        return 'success';
      }
    } else if (decodedJson.hasOwnProperty('error')) {
      return decodedJson['error'];
    } else {
      return 'Try again later';
    }
  } catch (error) {
    throw new Error(error as string);
  }
};



 static switchAccount = async (role: string | null, toggleRole: () => void) => {
  console.log("role is: ",role)
  console.log("phootgrapher role",appTexts.photographerRole)
  if (role === appTexts.photographerRole) {
    await ApiService.fetchWithAuth('/user/switch/role/', {
      method: 'POST',
    });
    toggleRole();
    window.location.href = "/home";
  } else {
    await ApiService.fetchWithAuth('/user/switch/role/', {
      method: 'POST',
    });
    toggleRole();
    window.location.href = "/dashboard";

  }
};
static async blockUser(photographerId: number): Promise< boolean> {
  try {
    // Check if user is authenticated
    const token = AuthTokenService.getToken();
    if (!token) {
      return false;
        
    }
    const response = await this.fetchWithAuth('/user/block/', {
      method: 'POST',
      body: JSON.stringify({
        blocked_user: photographerId,
      }),
    });
    if (!response.ok) {
      // const errorData = await response.json();
       return false;
       
    }
    // const data = await response.json();
    return true;

  } catch (error) {
    console.error('Error blocking user:', error); 
    return  false;
     
  }
}
static async reportUser(userId: number, data: {
  against_user: number,
                                title: string,
                                template_id: number,
                                other: string }): Promise<boolean> {
  try {
    const response = await this.fetchWithAuth('/settings/report/complaints/', {
      method: 'POST',
      body: JSON.stringify({...data,
"details": "profile",
      }

      ),
    });
    if (!response.ok) {
      return false;
    }
    return true;
  } catch (error) {
    console.error('Error reporting user:', error);
    return false;
  }
}



static async updateProfile(data: Partial<ProfileModel>): Promise<ProfileModel> {
  try {
    const response = await this.fetchWithAuth('/user/profile/', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to update profile');
    }
    return await response.json();
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
}

static async changeEmail(currentPassword: string, newEmail: string): Promise<void> {
  try {
    const response = await this.fetchWithAuth('/auth/users/set_email/', {
      method: 'POST',
      body: JSON.stringify({
        current_password: currentPassword,
        new_email: newEmail,
      }),
    });
    
    if (response.status === 204) {
      return;
    } else {
      const errorData = await response.json();
      if (errorData.new_email) {
        throw new Error(errorData.new_email);
      } else if (errorData.current_password) {
        throw new Error("Incorrect password. Please try again");
      } else {
        throw new Error("An error occurred while changing the email. Please try again.");
      }
    }
  } catch (error) {
    console.error('Error changing email:', error);
    throw error;
  }
}

static async changePassword(
  currentPassword: string,
  newPassword: string,
  reNewPassword: string
): Promise<void> {
  try {
    const response = await this.fetchWithAuth('/auth/users/set_password/', {
      method: 'POST',
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
        re_new_password: reNewPassword,
      }),
    });
    
    if (response.status === 204) {
      return;
    } else {
      const errorData = await response.json();
      if (errorData.current_password) {
        throw new Error("Incorrect current password. Please try again");
      } else if (errorData.new_password) {
        throw new Error(errorData.new_password);
      } else {
        throw new Error("An error occurred while changing the password. Please check your password and try again.");
      }
    }
  } catch (error) {
    console.error('Error changing password:', error);
    throw error;
  }
}

static async deleteAccount(password: string, action: 'disable' | 'delete'): Promise<number> {
  try {
    const response = await this.fetchWithAuth('/user/delete/', {
      method: 'POST',
      body: JSON.stringify({
        password: password,
        action: action,
      }),
    });
    return response.status;
  } catch (error) {
    console.error('Error deleting account:', error);
    throw error;
  }
}


}