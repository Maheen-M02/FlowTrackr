import { InventoryService } from '../inventory.service';
import { InventoryRepository } from '../inventory.repository';
import { OrderItem } from '../../../types/database.types';
import { AppError } from '../../../utils/AppError';

describe('InventoryService', () => {
  let service: InventoryService;
  let mockRepository: jest.Mocked<InventoryRepository>;

  beforeEach(() => {
    mockRepository = {
      checkAvailability: jest.fn(),
      reserveInventory: jest.fn(),
      releaseInventory: jest.fn(),
      deductInventory: jest.fn(),
      getInventory: jest.fn(),
      getInventoryByProductIds: jest.fn(),
    } as any;

    service = new InventoryService(mockRepository);
  });

  describe('checkAvailability', () => {
    it('should return true when sufficient inventory is available', async () => {
      mockRepository.checkAvailability.mockResolvedValue(true);

      const result = await service.checkAvailability('prod-1', 10);

      expect(result).toBe(true);
      expect(mockRepository.checkAvailability).toHaveBeenCalledWith('prod-1', 10);
    });

    it('should return false when insufficient inventory', async () => {
      mockRepository.checkAvailability.mockResolvedValue(false);

      const result = await service.checkAvailability('prod-1', 1000);

      expect(result).toBe(false);
    });

    it('should throw AppError for negative quantity', async () => {
      await expect(service.checkAvailability('prod-1', -5)).rejects.toThrow(AppError);
      await expect(service.checkAvailability('prod-1', -5)).rejects.toThrow(
        'Quantity must be positive'
      );
    });

    it('should throw AppError for zero quantity', async () => {
      await expect(service.checkAvailability('prod-1', 0)).rejects.toThrow(AppError);
      await expect(service.checkAvailability('prod-1', 0)).rejects.toThrow(
        'Quantity must be positive'
      );
    });

    it('should propagate repository errors', async () => {
      mockRepository.checkAvailability.mockRejectedValue(new Error('Database error'));

      await expect(service.checkAvailability('prod-1', 10)).rejects.toThrow('Database error');
    });
  });

  describe('reserveInventory', () => {
    const validItems: OrderItem[] = [
      {
        order_item_id: 'item-1',
        order_id: 'order-1',
        product_id: 'prod-1',
        quantity: 10,
        price_per_unit: 100,
      },
      {
        order_item_id: 'item-2',
        order_id: 'order-1',
        product_id: 'prod-2',
        quantity: 5,
        price_per_unit: 200,
      },
    ];

    it('should reserve inventory for all items', async () => {
      mockRepository.reserveInventory.mockResolvedValue(undefined);

      await service.reserveInventory(validItems);

      expect(mockRepository.reserveInventory).toHaveBeenCalledTimes(2);
      expect(mockRepository.reserveInventory).toHaveBeenCalledWith('prod-1', 10);
      expect(mockRepository.reserveInventory).toHaveBeenCalledWith('prod-2', 5);
    });

    it('should throw AppError for empty items array', async () => {
      await expect(service.reserveInventory([])).rejects.toThrow(AppError);
      await expect(service.reserveInventory([])).rejects.toThrow(
        'Items array cannot be empty'
      );
    });

    it('should throw AppError for negative quantity', async () => {
      const invalidItems: OrderItem[] = [
        {
          order_item_id: 'item-1',
          order_id: 'order-1',
          product_id: 'prod-1',
          quantity: -5,
          price_per_unit: 100,
        },
      ];

      await expect(service.reserveInventory(invalidItems)).rejects.toThrow(AppError);
      await expect(service.reserveInventory(invalidItems)).rejects.toThrow(
        'Quantity must be positive for product prod-1'
      );
    });

    it('should throw AppError for zero quantity', async () => {
      const invalidItems: OrderItem[] = [
        {
          order_item_id: 'item-1',
          order_id: 'order-1',
          product_id: 'prod-1',
          quantity: 0,
          price_per_unit: 100,
        },
      ];

      await expect(service.reserveInventory(invalidItems)).rejects.toThrow(AppError);
    });

    it('should propagate repository errors', async () => {
      mockRepository.reserveInventory.mockRejectedValue(
        new AppError(400, 'Insufficient inventory')
      );

      await expect(service.reserveInventory(validItems)).rejects.toThrow(
        'Insufficient inventory'
      );
    });

    it('should validate all items before reserving any', async () => {
      const mixedItems: OrderItem[] = [
        {
          order_item_id: 'item-1',
          order_id: 'order-1',
          product_id: 'prod-1',
          quantity: 10,
          price_per_unit: 100,
        },
        {
          order_item_id: 'item-2',
          order_id: 'order-1',
          product_id: 'prod-2',
          quantity: -5,
          price_per_unit: 200,
        },
      ];

      await expect(service.reserveInventory(mixedItems)).rejects.toThrow(AppError);
      expect(mockRepository.reserveInventory).not.toHaveBeenCalled();
    });
  });

  describe('releaseInventory', () => {
    const validItems: OrderItem[] = [
      {
        order_item_id: 'item-1',
        order_id: 'order-1',
        product_id: 'prod-1',
        quantity: 10,
        price_per_unit: 100,
      },
    ];

    it('should release inventory for all items', async () => {
      mockRepository.releaseInventory.mockResolvedValue(undefined);

      await service.releaseInventory(validItems);

      expect(mockRepository.releaseInventory).toHaveBeenCalledWith('prod-1', 10);
    });

    it('should throw AppError for empty items array', async () => {
      await expect(service.releaseInventory([])).rejects.toThrow(AppError);
      await expect(service.releaseInventory([])).rejects.toThrow(
        'Items array cannot be empty'
      );
    });

    it('should throw AppError for negative quantity', async () => {
      const invalidItems: OrderItem[] = [
        {
          order_item_id: 'item-1',
          order_id: 'order-1',
          product_id: 'prod-1',
          quantity: -5,
          price_per_unit: 100,
        },
      ];

      await expect(service.releaseInventory(invalidItems)).rejects.toThrow(AppError);
    });

    it('should propagate repository errors', async () => {
      mockRepository.releaseInventory.mockRejectedValue(new Error('Database error'));

      await expect(service.releaseInventory(validItems)).rejects.toThrow('Database error');
    });
  });

  describe('deductInventory', () => {
    const validItems: OrderItem[] = [
      {
        order_item_id: 'item-1',
        order_id: 'order-1',
        product_id: 'prod-1',
        quantity: 10,
        price_per_unit: 100,
      },
    ];

    it('should deduct inventory for all items', async () => {
      mockRepository.deductInventory.mockResolvedValue(undefined);

      await service.deductInventory(validItems);

      expect(mockRepository.deductInventory).toHaveBeenCalledWith('prod-1', 10);
    });

    it('should throw AppError for empty items array', async () => {
      await expect(service.deductInventory([])).rejects.toThrow(AppError);
      await expect(service.deductInventory([])).rejects.toThrow(
        'Items array cannot be empty'
      );
    });

    it('should throw AppError for negative quantity', async () => {
      const invalidItems: OrderItem[] = [
        {
          order_item_id: 'item-1',
          order_id: 'order-1',
          product_id: 'prod-1',
          quantity: -5,
          price_per_unit: 100,
        },
      ];

      await expect(service.deductInventory(invalidItems)).rejects.toThrow(AppError);
    });

    it('should propagate repository errors', async () => {
      mockRepository.deductInventory.mockRejectedValue(new Error('Database error'));

      await expect(service.deductInventory(validItems)).rejects.toThrow('Database error');
    });
  });

});
