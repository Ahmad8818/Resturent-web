/**
 * order.state-machine.ts — Pure domain logic for order lifecycle.
 *
 * Rules:
 *  - No mongoose imports
 *  - No side effects
 *  - All state knowledge lives here — services just call canTransition()
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export type OrderStatus =
    | 'pending'
    | 'accepted'
    | 'preparing'
    | 'ready'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled';

export interface TransitionResult {
    allowed: boolean;
    reason?: string;
}

// ─── Transition Table ─────────────────────────────────────────────────────────

/**
 * Strict, one-step-at-a-time lifecycle.
 * Terminal states (delivered, cancelled) have no outgoing transitions.
 *
 * pending → accepted → preparing → ready → out_for_delivery → delivered
 *   ↓           ↓          ↓         ↓
 * cancelled  cancelled  cancelled  delivered (takeaway/dine-in shortcut)
 */
const VALID_TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
    pending:          ['accepted', 'cancelled'],
    accepted:         ['preparing', 'cancelled'],
    preparing:        ['ready',    'cancelled'],
    ready:            ['out_for_delivery', 'delivered'],
    out_for_delivery: ['delivered'],
    delivered:        [],
    cancelled:        [],
} as const;

// ─── State Machine Functions ──────────────────────────────────────────────────

/**
 * Checks whether a status transition is permitted.
 *
 * @param current - The order's current OrderStatus.
 * @param next    - The desired next OrderStatus.
 * @returns       TransitionResult { allowed: boolean, reason?: string }
 */
export function canTransition(current: OrderStatus, next: OrderStatus): TransitionResult {
    const allowed = VALID_TRANSITIONS[current];

    if (!allowed) {
        return {
            allowed: false,
            reason:  `Unknown current status: '${current}'.`,
        };
    }

    if (!allowed.includes(next)) {
        return {
            allowed: false,
            reason:  `Cannot move order from '${current}' to '${next}'. ` +
                     `Allowed next states: [${allowed.join(', ') || 'none'}].`,
        };
    }

    return { allowed: true };
}

/**
 * Returns all valid next states from the current state.
 * Useful for admin UIs that need to render a dropdown of options.
 */
export function getNextStates(current: OrderStatus): readonly OrderStatus[] {
    return VALID_TRANSITIONS[current] ?? [];
}

/**
 * Returns true if the status is a terminal state (no further transitions).
 */
export function isTerminalStatus(status: OrderStatus): boolean {
    return VALID_TRANSITIONS[status]?.length === 0;
}

/**
 * Returns true if the order's stock was already deducted
 * (i.e. the order progressed past 'pending' into the kitchen).
 * Used by the expired-order cleanup job to decide whether a rollback is needed.
 */
export const STOCK_DEDUCTED_STATUSES: readonly OrderStatus[] = [
    'accepted',
    'preparing',
    'ready',
    'out_for_delivery',
] as const;

export function hadStockDeducted(status: OrderStatus): boolean {
    return (STOCK_DEDUCTED_STATUSES as readonly string[]).includes(status);
}
