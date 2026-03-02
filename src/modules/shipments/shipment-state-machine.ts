import { ShipmentStatus } from '../../types/database.types';
import { AppError } from '../../utils/AppError';

/**
 * Shipment state machine validator
 * Requirements: 6.2, 8.3, 8.5, 8.6, 8.7
 */

// Valid shipment status transitions
const VALID_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  [ShipmentStatus.CREATED]: [ShipmentStatus.ACCEPTED],
  [ShipmentStatus.ACCEPTED]: [ShipmentStatus.IN_TRANSIT],
  [ShipmentStatus.IN_TRANSIT]: [ShipmentStatus.DELIVERED],
  [ShipmentStatus.DELIVERED]: [ShipmentStatus.COMPLETED],
  [ShipmentStatus.COMPLETED]: [], // Terminal state
};

/**
 * Validate if a status transition is allowed
 * Requirements: 6.2, 8.3, 8.5, 8.6, 8.7
 */
export function validateShipmentTransition(
  currentStatus: ShipmentStatus,
  newStatus: ShipmentStatus
): void {
  const allowedTransitions = VALID_TRANSITIONS[currentStatus];

  if (!allowedTransitions.includes(newStatus)) {
    const validTransitionsStr = allowedTransitions.length > 0
      ? allowedTransitions.join(', ')
      : 'none (terminal state)';

    // Provide user-friendly error messages
    let userMessage = `Cannot change shipment status from ${currentStatus} to ${newStatus}.`;
    
    if (currentStatus === ShipmentStatus.DELIVERED && newStatus === ShipmentStatus.IN_TRANSIT) {
      userMessage = 'This shipment has already been delivered. Please refresh the page to see the latest status.';
    } else if (currentStatus === ShipmentStatus.COMPLETED) {
      userMessage = 'This shipment is already completed. Please refresh the page to see the latest status.';
    } else if (currentStatus === ShipmentStatus.IN_TRANSIT && newStatus === ShipmentStatus.IN_TRANSIT) {
      userMessage = 'Trip has already been started. Please refresh the page to see the latest status.';
    } else {
      userMessage += ` Valid transitions: ${validTransitionsStr}. Please refresh the page.`;
    }

    throw new AppError(400, userMessage);
  }
}

/**
 * Get valid transitions for a given status
 */
export function getValidShipmentTransitions(status: ShipmentStatus): ShipmentStatus[] {
  return VALID_TRANSITIONS[status] || [];
}

/**
 * Check if a status is a terminal state
 */
export function isTerminalShipmentStatus(status: ShipmentStatus): boolean {
  return VALID_TRANSITIONS[status].length === 0;
}
