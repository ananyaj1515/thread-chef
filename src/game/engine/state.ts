import type { GameState, LevelDefinition } from "./types.ts";

export function createInitialState(level: LevelDefinition): GameState {
  const chefs = Object.fromEntries(
    level.chefs.map((chef) => [
      chef.id,
      {
        chefId: chef.id,
        locationId: chef.startLocationId,
        heldResources: {},
        localVariables: {},
        status: "idle" as const,
        currentInstructionIndex: 0,
      },
    ]),
  );

  const resources = Object.fromEntries(
    level.resources.map((resource) => [
      resource.id,
      { resourceId: resource.id, quantity: resource.initialQuantity },
    ]),
  );

  return {
    phase: "planning",
    chefs,
    resources,
    currentScheduleIndex: 0,
  };
}

export function resetLevel(level: LevelDefinition): GameState {
  return createInitialState(level);
}
