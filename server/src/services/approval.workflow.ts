import { Document, Types } from 'mongoose';
import AppError from '../utils/AppError';

export interface WorkflowTransitionContext {
    userId: string;
    userRole: string;
    userPermissions: string[];
    action: string;
    notes?: string;
}

export interface StateDefinition {
    allowedTransitions: string[];
    requiredPermission?: string;
    requiredRole?: string[];
}

export class ApprovalWorkflowEngine {
    /**
     * Generic transition evaluator
     */
    static async transition<T extends Document>(
        doc: T,
        currentState: string,
        targetState: string,
        states: Record<string, StateDefinition>,
        context: WorkflowTransitionContext,
        onTransition: (doc: T) => Promise<T>
    ): Promise<T> {
        const stateDef = states[currentState];
        if (!stateDef) {
            throw new AppError(`Current state '${currentState}' is invalid or undefined.`, 400);
        }

        // 1. Check if the transition is allowed
        if (!stateDef.allowedTransitions.includes(targetState)) {
            throw new AppError(`Transition from '${currentState}' to '${targetState}' is not allowed.`, 400);
        }

        // 2. Validate permissions
        if (stateDef.requiredPermission && !context.userPermissions.includes(stateDef.requiredPermission)) {
            throw new AppError(`Access Denied: Missing permission '${stateDef.requiredPermission}' for this action.`, 403);
        }

        // 3. Validate roles (fallback or specific override)
        if (stateDef.requiredRole && !stateDef.requiredRole.includes(context.userRole) && context.userRole !== 'admin') {
            throw new AppError(`Access Denied: Role '${context.userRole}' is not authorized to approve this request.`, 403);
        }

        // 4. Update the doc state
        (doc as any).status = targetState;
        
        // Log to history if field exists
        if (Array.isArray((doc as any).history)) {
            (doc as any).history.push({
                fromState: currentState,
                toState: targetState,
                action: context.action,
                notes: context.notes,
                executedBy: new Types.ObjectId(context.userId),
                executedAt: new Date()
            });
        }

        // 5. Invoke custom business logic and return updated document
        return onTransition(doc);
    }
}

export default ApprovalWorkflowEngine;
