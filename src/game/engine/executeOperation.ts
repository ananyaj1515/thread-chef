import type {
  ChefState,
  ExecutionContext,
  ExecutionEvent,
  ExecutionResult,
  GameState,
  OperationDefinition,
} from "./types.ts";

function event(
  context: ExecutionContext,
  type: ExecutionEvent["type"],
  message: string,
  details: Record<string, unknown>,
): ExecutionEvent {
  return {
    id: `event-${context.eventOrder}`,
    order: context.eventOrder,
    type,
    chefId: context.chef.id,
    instructionId: context.instruction.id,
    message,
    details,
  };
}

function reject(
  state: GameState,
  context: ExecutionContext,
  reason: string,
  details: Record<string, unknown>,
): ExecutionResult {
  return {
    accepted: false,
    state: { ...state, phase: "failed" },
    events: [
      event(context, "operation-rejected", reason, {
        operationType: context.instruction.operation.type,
        ...details,
      }),
    ],
  };
}

function advanceChef(chef: ChefState, updates: Partial<ChefState>): ChefState {
  return {
    ...chef,
    ...updates,
    currentInstructionIndex: chef.currentInstructionIndex + 1,
  };
}

export function executeOperation(
  state: GameState,
  operation: OperationDefinition,
  context: ExecutionContext,
): ExecutionResult {
  const chefState = state.chefs[context.chef.id];
  if (!chefState) {
    return reject(state, context, `Unknown chef: ${context.chef.id}.`, {
      chefId: context.chef.id,
    });
  }

  const expectedInstruction = context.chef.instructions[chefState.currentInstructionIndex];
  if (!expectedInstruction || expectedInstruction.id !== context.instruction.id) {
    return reject(state, context, "Instruction executed out of order.", {
      expectedInstructionId: expectedInstruction?.id ?? null,
      actualInstructionId: context.instruction.id,
      currentInstructionIndex: chefState.currentInstructionIndex,
    });
  }

  let nextChef = chefState;
  let nextResources = state.resources;
  let details: Record<string, unknown> = {};

  switch (operation.type) {
    case "move": {
      if (!context.level.locationIds.includes(operation.destinationId)) {
        return reject(state, context, `Unknown location: ${operation.destinationId}.`, {
          destinationId: operation.destinationId,
        });
      }
      nextChef = advanceChef(chefState, {
        locationId: operation.destinationId,
        status: "moving",
      });
      details = { destinationId: operation.destinationId };
      break;
    }
    case "consume-resource": {
      if (!Number.isFinite(operation.amount) || operation.amount <= 0) {
        return reject(state, context, "Resource amount must be greater than zero.", {
          resourceId: operation.resourceId,
          requestedQuantity: operation.amount,
        });
      }

      const resource = state.resources[operation.resourceId];
      if (!resource || resource.quantity < operation.amount) {
        return reject(state, context, `Not enough ${operation.resourceId} available.`, {
          resourceId: operation.resourceId,
          availableQuantity: resource?.quantity ?? null,
          requestedQuantity: operation.amount,
        });
      }

      nextResources = {
        ...state.resources,
        [operation.resourceId]: {
          ...resource,
          quantity: resource.quantity - operation.amount,
        },
      };
      nextChef = advanceChef(chefState, {
        heldResources: {
          ...chefState.heldResources,
          [operation.resourceId]:
            (chefState.heldResources[operation.resourceId] ?? 0) + operation.amount,
        },
        status: "working",
      });
      details = {
        resourceId: operation.resourceId,
        amount: operation.amount,
        remainingQuantity: resource.quantity - operation.amount,
      };
      break;
    }
    case "prepare-dish": {
      const heldResource = Object.entries(chefState.heldResources).find(
        ([, quantity]) => quantity > 0,
      );

      if (!heldResource) {
        return reject(state, context, "Chef has no ingredient to prepare.", {
          locationId: chefState.locationId,
          heldResources: chefState.heldResources,
        });
      }

      nextChef = advanceChef(chefState, { status: "working" });
      details = {
        resourceId: heldResource[0],
        locationId: chefState.locationId,
      };
      break;
    }
    case "finish": {
      nextChef = advanceChef(chefState, { status: "finished" });
      details = {
        locationId: chefState.locationId,
      };
      break;
    }
  }

  const nextState: GameState = {
    ...state,
    chefs: { ...state.chefs, [context.chef.id]: nextChef },
    resources: nextResources,
    currentScheduleIndex: context.scheduleIndex + 1,
  };

  return {
    accepted: true,
    state: nextState,
    events: [
      event(context, "operation-completed", `${context.chef.name}: ${context.instruction.label}`, {
        operationType: operation.type,
        ...details,
      }),
    ],
  };
}
