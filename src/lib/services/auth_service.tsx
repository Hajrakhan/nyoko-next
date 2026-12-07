export class AuthTokenService {
  private static STORAGE_KEY = 'nyoko';
  private static AUTH_COOKIE_NAME = 'auth_token';

  static getToken(): string | null {
    if (typeof window === 'undefined') return null;
    
    const nyokoData = localStorage.getItem(this.STORAGE_KEY);
    const token = nyokoData ? JSON.parse(nyokoData).token : null;
    return token;
  }

  static getDataVerified(): boolean | null {
    if (typeof window === 'undefined') return null;
    const nyokoData = localStorage.getItem(this.STORAGE_KEY);
    const data_verified = nyokoData ? JSON.parse(nyokoData).data_verified : null;
    return data_verified;
  }

  static getRole(): string | null {
    if (typeof window === 'undefined') return null;
    
    const nyokoData = localStorage.getItem(this.STORAGE_KEY);
    const role = nyokoData ? JSON.parse(nyokoData).role : null;
    return role;
  }

  static getId(): string | null {
    if (typeof window === 'undefined') return null;
    
    const nyokoData = localStorage.getItem(this.STORAGE_KEY);
    const id = nyokoData ? JSON.parse(nyokoData).id : null;
    return id;
  }

  static setToken(token: string, refreshToken: string): void {
  if (typeof window === 'undefined') return;

  const nyokoData = JSON.parse(
    localStorage.getItem(this.STORAGE_KEY) || '{}'
  );

  nyokoData.token = token;
  nyokoData.refreshToken = refreshToken;

  localStorage.setItem(
    this.STORAGE_KEY,
    JSON.stringify(nyokoData)
  );

  // Share authentication cookies with qap.qa and admin.qap.qa
  document.cookie = `accessToken=${token}; Domain=.qap.qa; Path=/; Max-Age=2592000; Secure; SameSite=Lax`;

  document.cookie = `refreshToken=${refreshToken}; Domain=.qap.qa; Path=/; Max-Age=2592000; Secure; SameSite=Lax`;

  window.dispatchEvent(
    new CustomEvent('authStateChange', {
      detail: {
        type: 'login',
        token,
        refreshToken,
      },
    })
  );
}

  static toggleRole = () => {
    if (typeof window === 'undefined') return null;
  
    const nyokoData = JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '{}');
    const currentRole = nyokoData?.role;
  
    if (currentRole === 'photographer') {
      nyokoData.role = 'user';
    } else {
      nyokoData.role = 'photographer';
    }
  
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(nyokoData));
  
    return nyokoData.role;
  };

  static removeToken(): void {
  if (typeof window === 'undefined') return;

  localStorage.removeItem(this.STORAGE_KEY);

  document.cookie =
    'accessToken=; Domain=.qap.qa; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT';

  document.cookie =
    'refreshToken=; Domain=.qap.qa; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT';

  document.cookie =
    'auth_token=; Domain=.qap.qa; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT';

  window.dispatchEvent(
    new CustomEvent('authStateChange', {
      detail: { type: 'logout' },
    })
  );
}

  static isMyOwnProfile(bookingId: string): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    const nyokoData = localStorage.getItem(this.STORAGE_KEY);
    const storedId = nyokoData ? JSON.parse(nyokoData).id : null;
    
    if (bookingId !== undefined) {
      if (storedId == bookingId.toString()) {
        return true;
      }
    }
    return false;
  }

  static getCurrency(): string | null {
    if (typeof window === 'undefined') return null;
    const nyokoData = localStorage.getItem(this.STORAGE_KEY);
    const currency = nyokoData ? JSON.parse(nyokoData).currency : null;
    return currency;
  }

  static getEmail():string | null{
    if (typeof window === 'undefined') return null;
    const nyokoData = localStorage.getItem(this.STORAGE_KEY);
    const email = nyokoData ? JSON.parse(nyokoData).email : null;
    return email;
  }

  static getName():string | null{
    if (typeof window === 'undefined') return null;
    const nyokoData = localStorage.getItem(this.STORAGE_KEY);
    const email = nyokoData ? JSON.parse(nyokoData).name : null;
    return email;
  }

  static getPhonenumber():string | null{
    if (typeof window === 'undefined') return null;
    const nyokoData = localStorage.getItem(this.STORAGE_KEY);
    const phone = nyokoData ? JSON.parse(nyokoData).phone : null;
    return phone ?? "0000000";
  }

  static setData(id: string, email: string, username: string, data_verified: boolean, published: boolean, role: string, currency: string,phone:string,name:string): void {
    if (typeof window === 'undefined') return;
    console.log(phone)
    const nyokoData = JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '{}');
    nyokoData.id = id;
    nyokoData.email = email;
    nyokoData.username = username;
    nyokoData.data_verified = data_verified;
    nyokoData.published = published;
    nyokoData.role = role;
    nyokoData.name=name;
    nyokoData.phone=phone;
    nyokoData.currency = currency;
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(nyokoData));
    
    // Dispatch custom event to notify components of user data change
    window.dispatchEvent(new CustomEvent('authStateChange', { 
      detail: { type: 'userDataUpdate', userData: { id, email, username, data_verified, published, role, currency, phone, name } } 
    }));
  }
}
