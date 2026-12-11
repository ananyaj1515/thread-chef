import { executeSchedule } from "../engine/index.ts";
import type {
  ExecutionEvent,
  GameState,
  LevelDefinition,
  ScheduleEntry,
  SimulationResult,
} from "../engine/index.ts";

export type EventPresenter = (event: ExecutionEvent) => Promise<void> | void;

export async function runPlayback(
  level: LevelDefinition,
  schedule: ScheduleEntry[],
  presentEvent: EventPresenter,
  initialState?: GameState,
): Promise<SimulationResult> {
  const result = executeSchedule(level, schedule, initialState);

  for (const event of result.events) {
    await presentEvent(event);
  }

  return result;
}
