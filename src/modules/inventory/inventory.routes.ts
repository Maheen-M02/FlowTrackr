import { Router } from 'express';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';
import { InventoryRepository } from './inventory.repository';
import { supabaseClient } from '../../config/supabase';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();

// Initialize dependencies
const inventoryRepository = new InventoryRepository(supabaseClient);
const inventoryService = new InventoryService(inventoryRepository);
const inventoryController = new InventoryController(inventoryService);

// All routes require authentication
router.use(authMiddleware);

// Create inventory for a product (SELLER only)
router.post('/', inventoryController.createInventory);

// Get inventory by product ID
router.get('/:productId', inventoryController.getInventoryByProductId);

// Update inventory
router.patch('/:productId', inventoryController.updateInventory);

export default router;
