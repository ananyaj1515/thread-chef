import type {
  InstructionDefinition,
  LevelDefinition,
  ScheduleEntry,
  ScheduleValidation,
} from "./types.ts";

function getChef(level: LevelDefinition, chefId: string) {
  return level.chefs.find((chef) => chef.id === chefId);
}

function scheduledCount(schedule: ScheduleEntry[], chefId: string): number {
  return schedule.filter((entry) => entry.chefId === chefId).length;
}

export function getNextInstruction(
  level: LevelDefinition,
  schedule: ScheduleEntry[],
  chefId: string,
): InstructionDefinition | null {
  const chef = getChef(level, chefId);
  if (!chef) return null;

  return chef.instructions[scheduledCount(schedule, chefId)] ?? null;
}

export function appendInstruction(
  schedule: ScheduleEntry[],
  level: LevelDefinition,
  chefId: string,
  instructionId: string,
): ScheduleEntry[] {
  const nextInstruction = getNextInstruction(level, schedule, chefId);
  if (!nextInstruction || nextInstruction.id !== instructionId) {
    return schedule;
  }

  const order = schedule.length;
  return [
    ...schedule,
    {
      id: `schedule-${order}`,
      order,
      chefId,
      instructionId,
    },
  ];
}

export function undoLastEntry(schedule: ScheduleEntry[]): ScheduleEntry[] {
  return schedule.slice(0, -1);
}

export function clearSchedule(): ScheduleEntry[] {
  return [];
}

export function validateSchedule(
  level: LevelDefinition,
  schedule: ScheduleEntry[],
): ScheduleValidation {
  const expectedSize = level.chefs.reduce(
    (total, chef) => total + chef.instructions.length,
    0,
  );

  if (schedule.length !== expectedSize) {
    return {
      valid: false,
      reason: `Expected ${expectedSize} schedule entries, received ${schedule.length}.`,
    };
  }

  const nextIndexByChef = Object.fromEntries(
    level.chefs.map((chef) => [chef.id, 0]),
  ) as Record<string, number>;
  const seenIds = new Set<string>();

  for (let index = 0; index < schedule.length; index += 1) {
    const entry = schedule[index];
    if (!entry) continue;

    if (entry.order !== index || seenIds.has(entry.id)) {
      return { valid: false, reason: "Schedule entry IDs and order must be unique and contiguous.", entry };
    }
    seenIds.add(entry.id);

    const chef = getChef(level, entry.chefId);
    if (!chef) {
      return { valid: false, reason: `Unknown chef: ${entry.chefId}.`, entry };
    }

    const chefInstructionIndex = nextIndexByChef[chef.id] ?? 0;
    const expectedInstruction = chef.instructions[chefInstructionIndex];
    if (!expectedInstruction || expectedInstruction.id !== entry.instructionId) {
      return {
        valid: false,
        reason: `Instruction ${entry.instructionId} is out of order for ${chef.name}.`,
        entry,
      };
    }
    nextIndexByChef[chef.id] = chefInstructionIndex + 1;
  }

  return { valid: true };
}

export function isScheduleComplete(
  level: LevelDefinition,
  schedule: ScheduleEntry[],
): boolean {
  return validateSchedule(level, schedule).valid;
}
