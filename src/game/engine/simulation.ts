import { executeOperation } from "./executeOperation.ts";
import { createInitialState } from "./state.ts";
import { validateSchedule } from "./schedule.ts";
import type {
  ExecutionEvent,
  GameState,
  LevelDefinition,
  ScheduleEntry,
  SimulationResult,
} from "./types.ts";

function invalidScheduleResult(
  initialState: GameState,
  schedule: ScheduleEntry[],
  reason: string,
): SimulationResult {
  const entry = schedule[0];
  return {
    state: { ...initialState, phase: "failed" },
    events: [
      {
        id: "event-0",
        order: 0,
        type: "operation-rejected",
        chefId: entry?.chefId ?? "system",
        instructionId: entry?.instructionId ?? "schedule",
        message: reason,
        details: { scheduleLength: schedule.length },
      },
    ],
  };
}

export function executeSchedule(
  level: LevelDefinition,
  schedule: ScheduleEntry[],
  initialState: GameState = createInitialState(level),
): SimulationResult {
  const validation = validateSchedule(level, schedule);
  if (!validation.valid) {
    return invalidScheduleResult(initialState, schedule, validation.reason);
  }

  let state: GameState = { ...initialState, phase: "playing" };
  const events: ExecutionEvent[] = [];

  for (let index = 0; index < schedule.length; index += 1) {
    const entry = schedule[index];
    if (!entry) continue;

    const chef = level.chefs.find((candidate) => candidate.id === entry.chefId);
    const instruction = chef?.instructions.find(
      (candidate) => candidate.id === entry.instructionId,
    );

    if (!chef || !instruction) {
      return invalidScheduleResult(state, schedule, "Schedule references an unknown instruction.");
    }

    const result = executeOperation(state, instruction.operation, {
      level,
      chef,
      instruction,
      scheduleIndex: index,
      eventOrder: events.length,
    });
    events.push(...result.events);
    state = result.state;

    if (!result.accepted) return { state, events };
  }

  const finalEntry = schedule[schedule.length - 1];
  if (!finalEntry) return invalidScheduleResult(state, schedule, "Schedule is empty.");

  state = { ...state, phase: "completed" };
  events.push({
    id: `event-${events.length}`,
    order: events.length,
    type: "level-completed",
    chefId: finalEntry.chefId,
    instructionId: finalEntry.instructionId,
    message: `${level.title} completed.`,
    details: { levelId: level.id },
  });

  return { state, events };
}

export async function* playSchedule(
  level: LevelDefinition,
  schedule: ScheduleEntry[],
  initialState: GameState = createInitialState(level),
): AsyncIterable<ExecutionEvent> {
  const result = executeSchedule(level, schedule, initialState);
  for (const executionEvent of result.events) {
    yield executionEvent;
  }
}
