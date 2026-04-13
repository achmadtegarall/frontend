import api from './api';
import { STORAGE_KEYS } from '@/utils/constants';

class AuthService {
  constructor() {
    this.migrateLegacyKeys();
  }

  
  migrateLegacyKeys() {
    try {
      
      const oldToken = localStorage.getItem(STORAGE_KEYS.LEGACY.TOKEN) || 
                       localStorage.getItem(STORAGE_KEYS.LEGACY.ADMIN_TOKEN);
      
      if (oldToken && !localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN)) {
        console.log('Migrating legacy token to new format');
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, oldToken);
      }

      
      const oldUser = localStorage.getItem(STORAGE_KEYS.LEGACY.ADMIN_USER);
      if (oldUser && !localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) {
        console.log('Migrating legacy user profile to new format');
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, oldUser);
      }

      
      if (oldToken && !localStorage.getItem(STORAGE_KEYS.AUTH_PERSIST)) {
        localStorage.setItem(STORAGE_KEYS.AUTH_PERSIST, 'true');
      }
    } catch (e) {
      console.error('Migration failed:', e);
    }
  }
  async login(username, password, rememberMe = false) {
    try {
      const isEmail = username.includes('@');
      const payload = isEmail ? { email: username, password } : { username, password };
      
      const response = await api.post('/auth/login', payload);
      
      if (response.token) {
        
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, response.token);
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(response.user));
        localStorage.setItem(STORAGE_KEYS.AUTH_PERSIST, rememberMe ? 'true' : 'false');
        
        
        if (!rememberMe) {
          sessionStorage.setItem(STORAGE_KEYS.SESSION_ACTIVE, 'true');
        }

        
        this.clearLegacyKeys();
      }
      return response;
    } catch (error) {
      throw error.formattedMessage || 'Login failed';
    }
  }

  logout() {
    
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.AUTH_PERSIST);
    sessionStorage.removeItem(STORAGE_KEYS.SESSION_ACTIVE);
    
    
    this.clearLegacyKeys(true); 
  }

  clearLegacyKeys(clearDrafts = false) {
    const legacy = STORAGE_KEYS.LEGACY;
    
    
    localStorage.removeItem(legacy.TOKEN);
    localStorage.removeItem(legacy.ADMIN_TOKEN);
    localStorage.removeItem(legacy.ADMIN_USER);
    localStorage.removeItem('lastSubmissionCheck');

    if (clearDrafts) {
      
      localStorage.removeItem(STORAGE_KEYS.EAS_DRAFT);
      localStorage.removeItem(STORAGE_KEYS.EWP_DRAFT);
      localStorage.removeItem(STORAGE_KEYS.CHANNEL_REQUEST);
      
      
      localStorage.removeItem(legacy.EAS_FORM);
      localStorage.removeItem(legacy.EWP_JC);
      localStorage.removeItem(legacy.EWP_ID);
      
      
      localStorage.removeItem('ewp_form_JC_EWP');
      localStorage.removeItem('ewp_form_ID_EWP');
    }
  }

  
  checkSessionPersistence() {
    const isPersistent = localStorage.getItem(STORAGE_KEYS.AUTH_PERSIST) === 'true';
    const isSessionActive = sessionStorage.getItem(STORAGE_KEYS.SESSION_ACTIVE) === 'true';
    
    if (!isPersistent && !isSessionActive && this.isAuthenticated()) {
      console.log('Session expired (browser restart) and Remember Me was OFF. Logging out.');
      this.logout();
      return false;
    }
    return true;
  }

  getCurrentUser() {
    this.checkSessionPersistence();
    const userStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return userStr ? JSON.parse(userStr) : null;
  }

  getUserRole() {
    const user = this.getCurrentUser();
    return user ? user.role : 'visitor';
  }

  isAuthenticated() {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    return !!token;
  }

  getToken() {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  }
}

export default new AuthService();
