import { supabaseClient } from '../../config/supabase';
import { AppError } from '../../utils/AppError';
import { UserRole } from '../../types/common.types';

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  user: {
    id: string;
    email: string;
    name: string;
    role: UserRole;
  };
  token: string;
}

interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  // Role-specific fields
  companyName?: string; // For BUYER
  warehouseAddress?: string; // For SELLER
  vehicleNumber?: string; // For DRIVER
  licenseNumber?: string; // For DRIVER
}

export class AuthService {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const { email, password } = credentials;

    const client = supabaseClient.getClient();

    // Authenticate with Supabase Auth
    const { data: authData, error: authError } = await client.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      throw new AppError(401, 'Invalid email or password');
    }

    // Get user profile from app_users table
    const { data: userData, error: userError } = await client
      .from('app_users')
      .select('user_id, name, role')
      .eq('user_id', authData.user.id)
      .single();

    if (userError || !userData) {
      throw new AppError(404, 'User profile not found');
    }

    return {
      user: {
        id: userData.user_id,
        email: authData.user.email!,
        name: userData.name,
        role: userData.role as UserRole,
      },
      token: authData.session!.access_token,
    };
  }

  async register(data: RegisterRequest): Promise<LoginResponse> {
    const { email, password, name, role, companyName, warehouseAddress, vehicleNumber, licenseNumber } = data;

    const client = supabaseClient.getClient();

    // Validate role-specific fields
    if (role === UserRole.BUYER && !companyName) {
      throw new AppError(400, 'Company name is required for buyers');
    }
    if (role === UserRole.SELLER && !warehouseAddress) {
      throw new AppError(400, 'Warehouse address is required for sellers');
    }
    if (role === UserRole.DRIVER && (!vehicleNumber || !licenseNumber)) {
      throw new AppError(400, 'Vehicle number and license number are required for drivers');
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await client.auth.signUp({
      email,
      password,
    });

    if (authError) {
      if (authError.message.includes('already registered')) {
        throw new AppError(409, 'Email already registered');
      }
      throw new AppError(400, authError.message);
    }

    if (!authData.user) {
      throw new AppError(500, 'Failed to create user');
    }

    const userId = authData.user.id;

    try {
      // Create user profile in app_users table
      const { error: profileError } = await client
        .from('app_users')
        .insert({
          user_id: userId,
          name,
          role,
        });

      if (profileError) {
        throw new AppError(500, 'Failed to create user profile');
      }

      // Create role-specific profile
      if (role === UserRole.BUYER) {
        const { error: buyerError } = await client
          .from('buyers')
          .insert({
            buyer_id: userId,
            user_id: userId,
            company_name: companyName,
          });

        if (buyerError) {
          throw new AppError(500, 'Failed to create buyer profile');
        }
      } else if (role === UserRole.SELLER) {
        const { error: sellerError } = await client
          .from('sellers')
          .insert({
            seller_id: userId,
            user_id: userId,
            warehouse_address: warehouseAddress,
          });

        if (sellerError) {
          throw new AppError(500, 'Failed to create seller profile');
        }
      } else if (role === UserRole.DRIVER) {
        const { error: driverError } = await client
          .from('drivers')
          .insert({
            driver_id: userId,
            user_id: userId,
            vehicle_number: vehicleNumber,
            license_number: licenseNumber,
            status: 'AVAILABLE',
          });

        if (driverError) {
          throw new AppError(500, 'Failed to create driver profile');
        }
      }

      // Return login response
      return {
        user: {
          id: userId,
          email: authData.user.email!,
          name,
          role,
        },
        token: authData.session!.access_token,
      };
    } catch (error) {
      // Rollback: Delete the auth user if profile creation fails
      await client.auth.admin.deleteUser(userId);
      throw error;
    }
  }

  async getProfile(userId: string) {
    const client = supabaseClient.getClient();
    
    const { data, error } = await client
      .from('app_users')
      .select('user_id, name, role')
      .eq('user_id', userId)
      .single();

    if (error || !data) {
      throw new AppError(404, 'User not found');
    }

    return {
      id: data.user_id,
      name: data.name,
      role: data.role as UserRole,
    };
  }
}
