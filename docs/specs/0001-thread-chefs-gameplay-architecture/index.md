# 0001. Thread Chefs gameplay architecture

**Date**: 2026-12-11
**Status**: Proposed

## Summary

Thread Chefs uses one shared scheduling and simulation engine. Each level is a data definition that supplies chefs, ordered instructions, operations, resources, locations, starting state, and an objective.

The player constructs a complete schedule by clicking the next valid instruction card for either chef. Play becomes available only when every instruction has been scheduled exactly once. Playback runs automatically, one instruction at a time.

The simulation is the authority for game state. It returns execution events. Three.js and the HTML interface consume those events to animate chefs, update task cards, and explain outcomes. Animation timing never decides simulation correctness.

## Structure

1. `index.md` is the build facing architecture contract.
2. `rationale.md` records context, alternatives, reasoning, and references.

## Requirements

1. **AC1**: A level is defined as data and runs through one shared scheduling and simulation engine.
2. **AC2**: The player builds the complete schedule before playback by choosing the next valid instruction for either chef.
3. **AC3**: Instructions within each chef remain in their declared order while the player controls the interleaving between chefs.
4. **AC4**: Planning supports undoing the latest entry and clearing the complete timeline. Play is enabled only when every declared instruction is scheduled exactly once.
5. **AC5**: Playback executes the schedule automatically, highlights the current entry, and prevents schedule editing until completion or failure.
6. **AC6**: The simulation alone updates logical game state and returns execution events for Three.js and the HTML interface to present.
7. **AC7**: Level data and simulation state use named location IDs. Three.js owns the mapping from those IDs to scene positions.
8. **AC8**: Planned schedule entries and observed execution events are stored separately.
9. **AC9**: A resource operation validates availability, decreases shared pantry stock, and increases the chef's held quantity as one atomic state transition.
10. **AC10**: A rejected operation leaves state unchanged, stops playback, records an explanation event, and moves the game to `failed`.
11. **AC11**: Reset reconstructs the initial state from the level definition and returns the game to `planning`.
12. **AC12**: Level 0 gives both chefs the five instruction sequence Walk to pantry, Collect ingredient, Walk to counter, Prepare dish, and Finish, and completes without teaching a failure case.

## Decision

**Chosen option**: Shared engine with data defined levels

Every level reuses the same schedule builder, simulation state machine, operation executor, event history, playback controller, and presentation adapters.

Level specific content remains declarative. A level may introduce new operation types when its teaching concept requires them, but it does not replace the shared engine.

**Implementation skills**: None recorded in project context.

## Architecture

```text
Level definition
      |
      v
Schedule builder
      |
      v
Simulation engine
      |
      v
Execution events
      |
      +-------------------+
      |                   |
      v                   v
Three.js presentation    HTML interface
```

### Layer responsibilities

| Layer | Owns | Must not own |
|---|---|---|
| Level definition | Initial chefs, instructions, operations, resources, locations, and objective | Three.js objects, DOM elements, mutable runtime state |
| Schedule builder | The player plan and next valid instruction per chef | Simulation outcomes and animation |
| Simulation engine | State transitions, operation rules, validation, success, and failure | Rendering and animation timing |
| Execution event history | Facts produced during playback | The original player schedule |
| Three.js presentation | Chef models, kitchen objects, movement, and visual effects | Resource truth and synchronization outcomes |
| HTML interface | Instruction cards, planning timeline, controls, state explanations | Simulation rules |

## Level strategy

Levels are built one at a time as thin complete learning experiences. Shared mechanics are added to the engine only when the next level needs them.

The first implementation supports Level 0, First Shift. Later synchronization levels extend the operation union with read, check, calculate, write, acquire lock, release lock, wait, and signal operations as required.

Levels do not receive custom simulation callbacks. This keeps behaviour visible in data and prevents arbitrary code from bypassing shared invariants.

## Planning and playback flow

1. The level starts in `planning`.
2. The interface displays every chef's ordered instruction cards.
3. Only the next unscheduled instruction for each chef is enabled.
4. Clicking an enabled instruction appends a `ScheduleEntry`.
5. The player may undo the final entry or clear the complete schedule.
6. Play remains disabled until every instruction appears exactly once.
7. Play changes the phase to `playing` and locks schedule editing.
8. The engine executes schedule entries in order.
9. Each instruction updates state and produces one or more `ExecutionEvent` values.
10. Presentation systems animate and display those events.
11. Successful completion changes the phase to `completed`.
12. An operation that cannot complete changes the phase to `failed` and produces an explanation event.
13. Reset reconstructs the starting state, clears the schedule and events, and returns to `planning`.

## Data model

### Entity overview

| Entity | Required fields | Purpose |
|---|---|---|
| `LevelDefinition` | `id`, `title`, `objective`, `chefs`, `resources` | Static description of one level |
| `ChefDefinition` | `id`, `name`, `color`, `startLocationId`, `instructions` | Defines one chef and their ordered program |
| `InstructionDefinition` | `id`, `label`, `operation` | Player facing task card |
| `OperationDefinition` | `type` plus operation specific values | Logical action executed by the simulation |
| `ResourceDefinition` | `id`, `label`, `initialQuantity` | Initial shared resource state |
| `ScheduleEntry` | `id`, `order`, `chefId`, `instructionId` | One instruction in the player plan |
| `GameState` | `phase`, `chefs`, `resources`, `currentScheduleIndex` | Complete mutable simulation state |
| `ChefState` | `chefId`, `locationId`, `heldResources`, `localVariables`, `status`, `currentInstructionIndex` | Mutable state for one chef |
| `ResourceState` | `resourceId`, `quantity` | Mutable shared resource quantity |
| `ExecutionEvent` | `id`, `order`, `type`, `chefId`, `instructionId`, `message`, `details` | Records what actually happened |

### Relationships

```text
LevelDefinition
  contains many ChefDefinition values
  contains many ResourceDefinition values

ChefDefinition
  contains an ordered list of InstructionDefinition values

InstructionDefinition
  contains one OperationDefinition

ScheduleEntry
  references one ChefDefinition
  references one InstructionDefinition

GameState
  contains one ChefState for each chef
  contains one ResourceState for each resource

ExecutionEvent
  references the chef and instruction that caused it
```

### Core types

```ts
export type GamePhase =
  | "planning"
  | "playing"
  | "completed"
  | "failed";

export type ChefStatus =
  | "idle"
  | "moving"
  | "working"
  | "finished"
  | "failed";

export type OperationDefinition =
  | {
      type: "move";
      destinationId: string;
    }
  | {
      type: "consume-resource";
      resourceId: string;
      amount: number;
    }
  | {
      type: "prepare-dish";
    }
  | {
      type: "finish";
    };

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
  type: string;
  chefId: string;
  instructionId: string;
  message: string;
  details: Record<string, unknown>;
};
```

## Instruction and operation model

An instruction is what the player sees. An operation is what the simulation executes.

For Level 0, collecting an ingredient is atomic:

```text
Collect ingredient
  verifies stock
  decreases shared stock
  gives the resource to the chef
```

For a later race condition level, one visible kitchen concept can be exposed as smaller schedulable instructions:

```text
Read shared stock
Check local value
Calculate new value
Write shared stock
Receive resource
```

This allows both chefs to read the same stale value before either writes, without changing the simulation and presentation boundary.

## Location model

Level and simulation data use named location IDs, not Three.js vectors.

```ts
{
  type: "move",
  destinationId: "pantry-left",
}
```

The Three.js presentation maps location IDs to positions. The initial kitchen needs at least these anchors:

```text
chef-a-start
chef-b-start
pantry-left
pantry-right
counter-a
counter-b
```

There is one pantry. `pantry-left` and `pantry-right` are two interaction positions in front of the same shared resource.

## State transitions

```text
planning  -> playing    complete schedule and press Play
playing   -> completed  every scheduled instruction succeeds
playing   -> failed     an operation cannot complete
completed -> planning   Reset
failed    -> planning   Reset
```

Playback does not support pausing in the first implementation.

## Internal interface surface

The first engine should expose equivalent operations to these interfaces. Exact function names may follow local conventions.

```ts
createInitialState(level): GameState
getNextInstruction(level, state, chefId): InstructionDefinition | null
appendInstruction(schedule, level, state, chefId, instructionId): ScheduleEntry[]
undoLastEntry(schedule): ScheduleEntry[]
clearSchedule(): ScheduleEntry[]
isScheduleComplete(level, schedule): boolean
executeOperation(state, operation, context): ExecutionResult
playSchedule(level, schedule, initialState): AsyncIterable<ExecutionEvent>
resetLevel(level): GameState
```

`ExecutionResult` contains the next immutable state plus the events produced by the operation. The engine must not mutate Three.js objects or DOM elements.

## Value sourcing

| Value | Source |
|---|---|
| Enabled instruction card | The chef's next unscheduled instruction in `ChefDefinition.instructions` |
| Timeline label | `InstructionDefinition.label` referenced by `ScheduleEntry.instructionId` |
| Chef identity and color | `ChefDefinition` |
| Starting location | `ChefDefinition.startLocationId` |
| Pantry quantity | `ResourceState.quantity`, initialized from `ResourceDefinition.initialQuantity` |
| Held ingredient quantity | `ChefState.heldResources` |
| Current playback entry | `GameState.currentScheduleIndex` and the schedule |
| Active task highlight | The current `ScheduleEntry` references |
| Success | Every chef has completed every declared instruction without failure |
| Failure explanation | The rejected operation and state values captured in `ExecutionEvent.details` |
| Three.js destination | Presentation location registry keyed by operation `destinationId` |

## Key invariants

1. IDs are unique within a level.
2. Chef instructions execute only in declared order.
3. A complete schedule contains every declared instruction exactly once.
4. The player controls interleaving, not instruction order within a chef.
5. Schedule editing is disabled during playback.
6. The simulation is the only writer of `GameState`.
7. Three.js and the DOM consume events and never determine logical outcomes.
8. Resource quantities never become negative after a successful operation.
9. A failed operation does not partially update state.
10. Execution events never replace or mutate the original schedule.
11. Reset reconstructs state from the level definition rather than reversing animation state.

## Failure handling

If an operation cannot complete, playback stops immediately. The engine returns an explanation event containing the relevant chef, instruction, operation type, resource or location, and state values. The game enters `failed`.

Examples include an unavailable resource, an unknown location ID, an instruction executed out of order, or an invalid schedule reference.

Asset loading and animation failures are presentation failures. They must not silently change simulation state. The interface should report them separately during development.

## Level 0, First Shift

### Learning goal

Teach instruction cards, schedule construction, interleaving, timeline correction, playback, and reset without a synchronization failure.

### Setup

1. One shared pantry.
2. Two chefs with distinct colors.
3. Two assigned counters.
4. Two independent ingredients represented by one generic resource quantity of `2`.
5. One instruction panel per chef.
6. One planning timeline.

### Chef program

Both chefs use the same five instructions:

```text
Walk to pantry
Collect ingredient
Walk to counter
Prepare dish
Finish
```

Chef A moves through `pantry-left` and `counter-a`. Chef B moves through `pantry-right` and `counter-b`.

### Success condition

Every instruction from both chefs executes successfully. Both chefs finish at their assigned counters. The shared ingredient quantity reaches `0`. Each chef holds or has consumed exactly one ingredient for their dish.

### First version controls

```text
Instruction cards for Chef A and Chef B
Undo last scheduled instruction
Clear schedule
Play
Reset
```

Play is enabled only for a complete valid schedule.

## Proposed stack

| Layer | Choice | Reason |
|---|---|---|
| Level definitions | TypeScript data modules | Matches the existing Vite and TypeScript project and keeps definitions checked at build time |
| Simulation | Pure TypeScript functions and immutable state transitions | Keeps correctness independent from animation timing and makes later synchronization rules testable |
| Presentation | Existing Three.js scene and groups | Reuses the current kitchen, pantry, ingredient, and chef work |
| Interface | Existing HTML and CSS panels | Keeps task cards and timelines accessible and independent from WebGL |
| Persistence | Browser memory only | Matches the confirmed first version scope and avoids premature storage work |
| Animation | Three.js presentation adapter, with `AnimationMixer` only when animated character assets are introduced | Keeps animation optional and downstream from simulation events |

No database, backend, authentication, networking, or saved progression is part of this decision.

## Consequences

**Positive**:

1. New levels reuse scheduling, simulation, playback, and interface systems.
2. Synchronization logic can be tested without WebGL.
3. The same player facing concepts can become more detailed in later levels.
4. Planned schedules remain available for comparison with actual events.
5. Visual assets can change without rewriting gameplay rules.

**Negative and tradeoffs**:

1. The first level requires more structure than directly moving Three.js objects from button handlers.
2. Level authors must define stable IDs and valid references.
3. Presentation code must translate logical events into animations.
4. Additional synchronization concepts require new explicit operation types.

**Neutral**:

1. Level data lives in code rather than an editor or external format.
2. State resets on page refresh.
3. Playback is automatic and cannot pause in the first implementation.

## Follow-up

1. Build Level 0 as the first complete vertical slice.
2. Add pure simulation tests before adding synchronization operation types.
3. Design the Last Tomato level only after First Shift scheduling and playback are usable.
4. Add saved progression only when the campaign needs it.
5. Add pause, replay, and playback speed only after the automatic flow is understandable.

## Rationale

See [rationale.md](rationale.md) for context, alternatives, reasoning, and verified references.
