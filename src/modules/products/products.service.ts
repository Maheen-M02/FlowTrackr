import { ProductsRepository } from './products.repository';
import { Product } from '../../types/database.types';
import { AppError } from '../../utils/AppError';
import { UserRole } from '../../types/common.types';

interface CreateProductRequest {
  sellerId: string;
  name: string;
  description: string;
  price: number;
}

interface UpdateProductRequest {
  name?: string;
  description?: string;
  price?: number;
}

export class ProductsService {
  private repository: ProductsRepository;

  constructor() {
    this.repository = new ProductsRepository();
  }

  /**
   * Get product by ID
   * Buyers can only see products from their mapped sellers
   */
  async getById(productId: number, userId: string, userRole: UserRole): Promise<Product> {
    const product = await this.repository.getById(productId);

    if (!product) {
      throw new AppError(404, 'Product not found');
    }

    // Sellers can only see their own products
    if (userRole === UserRole.SELLER) {
      const belongsToSeller = await this.repository.belongsToSellerUser(productId, userId);
      if (!belongsToSeller) {
        throw new AppError(403, 'Access denied');
      }
    }

    return product;
  }

  /**
   * List products
   * - Sellers see their own products
   * - Buyers see products from mapped sellers
   * - Admins see all products
   */
  async list(userId: string, userRole: UserRole): Promise<Product[]> {
    if (userRole === UserRole.SELLER) {
      return this.repository.getBySellerUserId(userId);
    } else if (userRole === UserRole.BUYER) {
      return this.repository.getAvailableForBuyerUserId(userId);
    } else if (userRole === UserRole.ADMIN) {
      // Admins can see all products - implement if needed
      throw new AppError(501, 'Admin product listing not implemented');
    }

    return [];
  }

  /**
   * Create a new product (Seller only)
   */
  async create(userId: string, data: Omit<CreateProductRequest, 'sellerId'>): Promise<Product> {
    // Validate price
    if (data.price <= 0) {
      throw new AppError(400, 'Price must be greater than 0');
    }

    const product = await this.repository.createForUser(userId, {
      name: data.name,
      description: data.description,
      price: data.price,
    });

    return product;
  }

  /**
   * Update a product (Seller only, own products)
   */
  async update(productId: number, userId: string, updates: UpdateProductRequest): Promise<Product> {
    // Check ownership
    const belongsToSeller = await this.repository.belongsToSellerUser(productId, userId);
    if (!belongsToSeller) {
      throw new AppError(404, 'Product not found or access denied');
    }

    // Validate price if provided
    if (updates.price !== undefined && updates.price <= 0) {
      throw new AppError(400, 'Price must be greater than 0');
    }

    const product = await this.repository.update(productId, updates);
    return product;
  }

  /**
   * Delete a product (Seller only, own products)
   */
  async delete(productId: number, userId: string): Promise<void> {
    // Check ownership
    const belongsToSeller = await this.repository.belongsToSellerUser(productId, userId);
    if (!belongsToSeller) {
      throw new AppError(404, 'Product not found or access denied');
    }

    await this.repository.delete(productId);
  }
}
