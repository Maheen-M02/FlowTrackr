import { InventoryRepository } from '../inventory.repository';
import { ISupabaseClient } from '../../../config/supabase';
import { Inventory } from '../../../types/database.types';
import { AppError } from '../../../utils/AppError';

describe('InventoryRepository', () => {
  let repository: InventoryRepository;
  let mockClient: jest.Mocked<ISupabaseClient>;

  beforeEach(() => {
    mockClient = {
      query: jest.fn(),
      queryOne: jest.fn(),
      execute: jest.fn(),
      transaction: jest.fn(),
      rpc: jest.fn(),
      getClient: jest.fn(),
      verifyToken: jest.fn(),
    };

    repository = new InventoryRepository(mockClient);
  });

  describe('getInventory', () => {
    it('should return inventory for a valid product ID', async () => {
      const mockInventory: Inventory = {
        inventory_id: 'inv-1',
        product_id: 'prod-1',
        available_qty: 100,
        reserved_qty: 20,
        total_qty: 120,
      };

      mockClient.queryOne.mockResolvedValue(mockInventory);

      const result = await repository.getInventory('prod-1');

      expect(result).toEqual(mockInventory);
      expect(mockClient.queryOne).toHaveBeenCalledWith(
        expect.stringContaining('SELECT'),
        ['prod-1']
      );
    });

    it('should return null for non-existent product', async () => {
      mockClient.queryOne.mockResolvedValue(null);

      const result = await repository.getInventory('non-existent');

      expect(result).toBeNull();
    });

    it('should throw error on database failure', async () => {
      mockClient.queryOne.mockRejectedValue(new Error('Database error'));

      await expect(repository.getInventory('prod-1')).rejects.toThrow('Database error');
    });
  });

  describe('checkAvailability', () => {
    it('should return true when sufficient inventory is available', async () => {
      mockClient.queryOne.mockResolvedValue({ available_qty: 100 });

      const result = await repository.checkAvailability('prod-1', 50);

      expect(result).toBe(true);
    });

    it('should return false when insufficient inventory', async () => {
      mockClient.queryOne.mockResolvedValue({ available_qty: 30 });

      const result = await repository.checkAvailability('prod-1', 50);

      expect(result).toBe(false);
    });

    it('should return false when product does not exist', async () => {
      mockClient.queryOne.mockResolvedValue(null);

      const result = await repository.checkAvailability('non-existent', 10);

      expect(result).toBe(false);
    });

    it('should throw error on database failure', async () => {
      mockClient.queryOne.mockRejectedValue(new Error('Database error'));

      await expect(repository.checkAvailability('prod-1', 10)).rejects.toThrow('Database error');
    });
  });

  describe('reserveInventory', () => {
    it('should call reserve_inventory RPC with correct parameters', async () => {
      mockClient.rpc.mockResolvedValue(undefined);

      await repository.reserveInventory('prod-1', 10);

      expect(mockClient.rpc).toHaveBeenCalledWith('reserve_inventory', {
        p_product_id: 'prod-1',
        p_quantity: 10,
      });
    });

    it('should throw AppError when insufficient inventory', async () => {
      mockClient.rpc.mockRejectedValue(new Error('Insufficient inventory'));

      await expect(repository.reserveInventory('prod-1', 1000)).rejects.toThrow(AppError);
      await expect(repository.reserveInventory('prod-1', 1000)).rejects.toThrow(
        'Insufficient inventory for product prod-1'
      );
    });

    it('should throw error on RPC failure', async () => {
      mockClient.rpc.mockRejectedValue(new Error('RPC error'));

      await expect(repository.reserveInventory('prod-1', 10)).rejects.toThrow('RPC error');
    });
  });

  describe('releaseInventory', () => {
    it('should call release_inventory RPC with correct parameters', async () => {
      mockClient.rpc.mockResolvedValue(undefined);

      await repository.releaseInventory('prod-1', 10);

      expect(mockClient.rpc).toHaveBeenCalledWith('release_inventory', {
        p_product_id: 'prod-1',
        p_quantity: 10,
      });
    });

    it('should throw error on RPC failure', async () => {
      mockClient.rpc.mockRejectedValue(new Error('RPC error'));

      await expect(repository.releaseInventory('prod-1', 10)).rejects.toThrow('RPC error');
    });
  });

  describe('deductInventory', () => {
    it('should call deduct_inventory RPC with correct parameters', async () => {
      mockClient.rpc.mockResolvedValue(undefined);

      await repository.deductInventory('prod-1', 10);

      expect(mockClient.rpc).toHaveBeenCalledWith('deduct_inventory', {
        p_product_id: 'prod-1',
        p_quantity: 10,
      });
    });

    it('should throw error on RPC failure', async () => {
      mockClient.rpc.mockRejectedValue(new Error('RPC error'));

      await expect(repository.deductInventory('prod-1', 10)).rejects.toThrow('RPC error');
    });
  });

  describe('getInventoryByProductIds', () => {
    it('should return inventory for multiple products', async () => {
      const mockInventories: Inventory[] = [
        {
          inventory_id: 'inv-1',
          product_id: 'prod-1',
          available_qty: 100,
          reserved_qty: 20,
          total_qty: 120,
        },
        {
          inventory_id: 'inv-2',
          product_id: 'prod-2',
          available_qty: 50,
          reserved_qty: 10,
          total_qty: 60,
        },
      ];

      mockClient.query.mockResolvedValue(mockInventories);

      const result = await repository.getInventoryByProductIds(['prod-1', 'prod-2']);

      expect(result).toEqual(mockInventories);
      expect(mockClient.query).toHaveBeenCalledWith(
        expect.stringContaining('WHERE product_id IN'),
        ['prod-1', 'prod-2']
      );
    });

    it('should return empty array for empty product IDs', async () => {
      const result = await repository.getInventoryByProductIds([]);

      expect(result).toEqual([]);
      expect(mockClient.query).not.toHaveBeenCalled();
    });

    it('should throw error on database failure', async () => {
      mockClient.query.mockRejectedValue(new Error('Database error'));

      await expect(repository.getInventoryByProductIds(['prod-1'])).rejects.toThrow(
        'Database error'
      );
    });
  });
});
