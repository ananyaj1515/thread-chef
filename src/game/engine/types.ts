export type GamePhase = "planning" | "playing" | "completed" | "failed";

export type ChefStatus = "idle" | "moving" | "working" | "finished" | "failed";

export type OperationDefinition =
  | { type: "move"; destinationId: string }
  | { type: "consume-resource"; resourceId: string; amount: number }
  | { type: "prepare-dish" }
  | { type: "finish" };

export type InstructionDefinition = {
  id: string;
  label: string;
  operation: OperationDefinition;
};

export type ChefDefinition = {
  id: string;
  name: string;
  color: string;
  startLocationId: string;
  instructions: InstructionDefinition[];
};

export type ResourceDefinition = {
  id: string;
  label: string;
  initialQuantity: number;
};

export type LevelDefinition = {
  id: string;
  title: string;
  objective: string;
  locationIds: string[];
  chefs: ChefDefinition[];
  resources: ResourceDefinition[];
};

export type ScheduleEntry = {
  id: string;
  order: number;
  chefId: string;
  instructionId: string;
};

export type ChefState = {
  chefId: string;
  locationId: string;
  heldResources: Record<string, number>;
  localVariables: Record<string, number | string | boolean>;
  status: ChefStatus;
  currentInstructionIndex: number;
};

export type ResourceState = {
  resourceId: string;
  quantity: number;
};

export type GameState = {
  phase: GamePhase;
  chefs: Record<string, ChefState>;
  resources: Record<string, ResourceState>;
  currentScheduleIndex: number;
};

export type ExecutionEvent = {
  id: string;
  order: number;
  type: "operation-completed" | "operation-rejected" | "level-completed";
  chefId: string;
  instructionId: string;
  message: string;
  details: Record<string, unknown>;
};

export type ExecutionContext = {
  level: LevelDefinition;
  chef: ChefDefinition;
  instruction: InstructionDefinition;
  scheduleIndex: number;
  eventOrder: number;
};

export type ExecutionResult = {
  state: GameState;
  events: ExecutionEvent[];
  accepted: boolean;
};

export type ScheduleValidation =
  | { valid: true }
  | { valid: false; reason: string; entry?: ScheduleEntry };

export type SimulationResult = {
  state: GameState;
  events: ExecutionEvent[];
};
