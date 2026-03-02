import { OrderStatus } from '../../types/database.types';
import { AppError } from '../../utils/AppError';

/**
 * Order state machine validator
 * Requirements: 8.1, 8.2, 8.4, 8.6, 8.7
 */

// Valid order status transitions
const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.REJECTED],
  [OrderStatus.CONFIRMED]: [OrderStatus.COMPLETED],
  [OrderStatus.REJECTED]: [], // Terminal state
  [OrderStatus.COMPLETED]: [], // Terminal state
};

/**
 * Validate if a status transition is allowed
 * Requirements: 8.1, 8.2, 8.4
 */
export function validateOrderTransition(
  currentStatus: OrderStatus,
  newStatus: OrderStatus
): void {
  const allowedTransitions = VALID_TRANSITIONS[currentStatus];

  if (!allowedTransitions.includes(newStatus)) {
    const validTransitionsStr = allowedTransitions.length > 0
      ? allowedTransitions.join(', ')
      : 'none (terminal state)';

    // Provide user-friendly error messages
    let userMessage = `Cannot change order status from ${currentStatus} to ${newStatus}.`;
    
    if (currentStatus === OrderStatus.CONFIRMED && newStatus === OrderStatus.CONFIRMED) {
      userMessage = 'This order has already been confirmed. Please refresh the page to see the latest status.';
    } else if (currentStatus === OrderStatus.REJECTED) {
      userMessage = 'This order has been rejected and cannot be modified. Please refresh the page.';
    } else if (currentStatus === OrderStatus.COMPLETED) {
      userMessage = 'This order is already completed. Please refresh the page to see the latest status.';
    } else {
      userMessage += ` Valid transitions: ${validTransitionsStr}. Please refresh the page.`;
    }

    throw new AppError(400, userMessage);
  }
}

/**
 * Get valid transitions for a given status
 */
export function getValidOrderTransitions(status: OrderStatus): OrderStatus[] {
  return VALID_TRANSITIONS[status] || [];
}

/**
 * Check if a status is a terminal state
 */
export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return VALID_TRANSITIONS[status].length === 0;
}
