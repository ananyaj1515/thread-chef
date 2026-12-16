import type { ChefDefinition, LevelDefinition } from "../engine/types.ts";

function createChef(
  id: "chef-a" | "chef-b",
  name: string,
  color: string,
  startLocationId: string,
  pantryLocationId: string,
  counterLocationId: string,
  resourceId: "tomato" | "broccoli",
): ChefDefinition {
  return {
    id,
    name,
    color,
    startLocationId,
    instructions: [
      {
        id: `${id}-walk-to-pantry`,
        label: "Walk to pantry",
        operation: { type: "move", destinationId: pantryLocationId },
      },
      {
        id: `${id}-collect-ingredient`,
        label: "Collect ingredient",
        operation: { type: "consume-resource", resourceId, amount: 1 },
      },
      {
        id: `${id}-walk-to-counter`,
        label: "Walk to counter",
        operation: { type: "move", destinationId: counterLocationId },
      },
      {
        id: `${id}-prepare-dish`,
        label: "Prepare dish",
        operation: { type: "prepare-dish" },
      },
      {
        id: `${id}-finish`,
        label: "Finish",
        operation: { type: "finish" },
      },
    ],
  };
}

export const level0: LevelDefinition = {
  id: "first-shift",
  title: "First Shift",
  objective: "Schedule both chefs so they each prepare one dish.",
  locationIds: [
    "chef-a-start",
    "chef-b-start",
    "pantry-left",
    "pantry-right",
    "counter-a",
    "counter-b",
  ],
  chefs: [
    createChef("chef-a", "Chef A", "#f97316", "chef-a-start", "pantry-left", "counter-a", "tomato"),
    createChef("chef-b", "Chef B", "#0ea5e9", "chef-b-start", "pantry-right", "counter-b", "broccoli"),
  ],
  resources: [
    { id: "broccoli", label: "Broccoli", initialQuantity: 1 },
    { id: "tomato", label: "Tomato", initialQuantity: 1 },
  ],
};
