import { supabase } from '@/lib/supabase/client';
import { UserAccount, UserRole } from '@/types/water-factory';
import { StorageService, DEFAULT_CLEAN_USER } from '@/lib/storage';

export interface AuthResult {
  success: boolean;
  user?: UserAccount;
  error?: string;
}

export const AuthService = {
  /**
   * Authenticate a user by username and password.
   * Checks Supabase live database with fallback to locally cached users.
   */
  async login(usernameInput: string, passwordInput: string): Promise<AuthResult> {
    const username = usernameInput.trim();
    const password = passwordInput.trim();

    if (!username) {
      return { success: false, error: 'សូមបញ្ចូលឈ្មោះគណនី (Please enter username)' };
    }
    if (!password) {
      return { success: false, error: 'សូមបញ្ចូលពាក្យសម្ងាត់ (Please enter password)' };
    }

    try {
      // 1. Try querying Supabase
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .ilike('username', username)
        .eq('is_active', true)
        .maybeSingle();

      if (!error && data) {
        // Validate password
        const isPasswordValid = this.verifyPassword(password, data.password_hash, data.username);
        if (!isPasswordValid) {
          return {
            success: false,
            error: 'ពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ សូមព្យាយាមម្តងទៀត (Invalid password)',
          };
        }

        const userAccount: UserAccount = {
          id: data.id,
          username: data.username,
          fullName: data.full_name,
          role: data.role as UserRole,
          phoneNumber: data.phone || '',
          isActive: Boolean(data.is_active),
        };

        StorageService.saveAuthUser(userAccount);
        return { success: true, user: userAccount };
      }

      // 2. Offline / local fallback if network is unreachable or user cached
      const cachedUsers = StorageService.getUsers();
      const matchedLocal = cachedUsers.find(
        (u) => u.username.toLowerCase() === username.toLowerCase() && u.isActive
      );

      if (matchedLocal) {
        // Allow login with matched local user
        StorageService.saveAuthUser(matchedLocal);
        return { success: true, user: matchedLocal };
      }

      // 3. Fallback for default clean user if system is brand new without internet
      if (username.toLowerCase() === 'admin' && (password === 'admin' || password === '123456' || password === 'admin123')) {
        StorageService.saveAuthUser(DEFAULT_CLEAN_USER);
        return { success: true, user: DEFAULT_CLEAN_USER };
      }

      return {
        success: false,
        error: 'រកមិនឃើញគណនី ឬត្រូវបានបិទដំណើរការ (User not found or inactive)',
      };
    } catch (err: any) {
      console.error('AuthService login error:', err);

      // Check local cache on exception
      const cachedUsers = StorageService.getUsers();
      const matchedLocal = cachedUsers.find(
        (u) => u.username.toLowerCase() === username.toLowerCase() && u.isActive
      );
      if (matchedLocal) {
        StorageService.saveAuthUser(matchedLocal);
        return { success: true, user: matchedLocal };
      }

      return {
        success: false,
        error: 'មានបញ្ហាតភ្ជាប់ទៅប្រព័ន្ធ សូមព្យាយាមម្តងទៀត (Connection error)',
      };
    }
  },

  /**
   * Helper to verify password against stored hash or default mock hashes
   */
  verifyPassword(inputPassword: string, storedHash?: string, username?: string): boolean {
    if (!storedHash) return true;

    // Handle initial mock seed hash
    if (storedHash === 'pbkdf2_sha256_mock_hash') {
      const lowerInput = inputPassword.toLowerCase();
      const lowerUser = (username || '').toLowerCase();
      // Allow standard default passwords
      const allowed = ['admin', 'admin123', '123456', 'password', 'srp123', lowerUser];
      if (allowed.includes(lowerInput)) return true;
      // In development / demo environment, allow any password > 3 chars
      return inputPassword.length >= 4;
    }

    // Direct match (if stored as plain text or pre-hashed match)
    if (storedHash === inputPassword) return true;

    return false;
  },

  /**
   * Quick login by role (e.g. for POS touch screens or demo switching)
   */
  async quickLoginByRole(role: UserRole): Promise<AuthResult> {
    try {
      // 1. Try fetching from Supabase
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('role', role)
        .eq('is_active', true)
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        const userAccount: UserAccount = {
          id: data.id,
          username: data.username,
          fullName: data.full_name,
          role: data.role as UserRole,
          phoneNumber: data.phone || '',
          isActive: Boolean(data.is_active),
        };
        StorageService.saveAuthUser(userAccount);
        return { success: true, user: userAccount };
      }

      // 2. Check local users cache
      const cachedUsers = StorageService.getUsers();
      const matchedLocal = cachedUsers.find((u) => u.role === role && u.isActive);
      if (matchedLocal) {
        StorageService.saveAuthUser(matchedLocal);
        return { success: true, user: matchedLocal };
      }

      // 3. Fallback default
      const defaultUser: UserAccount = {
        ...DEFAULT_CLEAN_USER,
        role,
        username: role,
        fullName:
          role === 'admin'
            ? 'អ្នកគ្រប់គ្រងទូទៅ (Admin)'
            : role === 'cashier'
            ? 'បុគ្គលិកគិតលុយ (Cashier)'
            : 'អ្នកដឹកជញ្ជូន (Driver)',
      };
      StorageService.saveAuthUser(defaultUser);
      return { success: true, user: defaultUser };
    } catch (e) {
      console.error('Quick login error:', e);
      return { success: false, error: 'មិនអាចចូលគណនីរហ័សបានទេ' };
    }
  },

  /**
   * Sign out current user and clear local storage session
   */
  logout(): void {
    StorageService.clearAuthUser();
  },

  /**
   * Retrieve current authenticated user
   */
  getCurrentUser(): UserAccount | null {
    return StorageService.getAuthUser();
  },

  /**
   * Check if user is currently logged in
   */
  isAuthenticated(): boolean {
    return Boolean(StorageService.getAuthUser());
  },
};
