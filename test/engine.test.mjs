import assert from "node:assert/strict";
import test from "node:test";

import {
  appendInstruction,
  createInitialState,
  executeOperation,
  executeSchedule,
  isScheduleComplete,
  resetLevel,
  validateSchedule,
} from "../src/game/engine/index.ts";
import { level0 } from "../src/game/levels/level0.ts";
import { runPlayback } from "../src/game/playback/runPlayback.ts";

function createCompleteSchedule() {
  let schedule = [];
  for (let instructionIndex = 0; instructionIndex < 5; instructionIndex += 1) {
    for (const chef of level0.chefs) {
      const instruction = chef.instructions[instructionIndex];
      schedule = appendInstruction(schedule, level0, chef.id, instruction.id);
    }
  }
  return schedule;
}

test("Level 0 creates deterministic initial state", () => {
  const initial = createInitialState(level0);
  assert.deepEqual(resetLevel(level0), initial);
  assert.equal(initial.phase, "planning");
  assert.equal(initial.resources.tomato.quantity, 1);
  assert.equal(initial.resources.broccoli.quantity, 1);
  assert.equal(initial.chefs["chef-a"].locationId, "chef-a-start");
  assert.equal(initial.chefs["chef-b"].locationId, "chef-b-start");
});

test("schedule builder enforces each chef's declared instruction order", () => {
  const chef = level0.chefs[0];
  const rejected = appendInstruction([], level0, chef.id, chef.instructions[1].id);
  assert.deepEqual(rejected, []);

  const schedule = createCompleteSchedule();
  assert.equal(isScheduleComplete(level0, schedule), true);
  assert.deepEqual(validateSchedule(level0, schedule), { valid: true });
});

test("a complete Level 0 schedule executes all four operation types", () => {
  const result = executeSchedule(level0, createCompleteSchedule());

  assert.equal(result.state.phase, "completed");
  assert.equal(result.state.currentScheduleIndex, 10);
  assert.equal(result.state.resources.tomato.quantity, 0);
  assert.equal(result.state.resources.broccoli.quantity, 0);
  assert.equal(result.state.chefs["chef-a"].locationId, "counter-a");
  assert.equal(result.state.chefs["chef-b"].locationId, "counter-b");
  assert.equal(result.state.chefs["chef-a"].heldResources.tomato, 1);
  assert.equal(result.state.chefs["chef-b"].heldResources.broccoli, 1);
  assert.equal(result.state.chefs["chef-a"].status, "finished");
  assert.equal(result.state.chefs["chef-b"].status, "finished");
  assert.equal(result.events.length, 11);
  assert.equal(result.events.at(-1).type, "level-completed");

  const chefAPrepareEvent = result.events.find(
    (event) =>
      event.chefId === "chef-a" &&
      event.details.operationType === "prepare-dish",
  );
  const chefBPrepareEvent = result.events.find(
    (event) =>
      event.chefId === "chef-b" &&
      event.details.operationType === "prepare-dish",
  );

  assert.equal(chefAPrepareEvent.details.resourceId, "tomato");
  assert.equal(chefAPrepareEvent.details.locationId, "counter-a");
  assert.equal(chefBPrepareEvent.details.resourceId, "broccoli");
  assert.equal(chefBPrepareEvent.details.locationId, "counter-b");

  const chefAFinishEvent = result.events.find(
    (event) =>
      event.chefId === "chef-a" &&
      event.details.operationType === "finish",
  );
  const chefBFinishEvent = result.events.find(
    (event) =>
      event.chefId === "chef-b" &&
      event.details.operationType === "finish",
  );

  assert.equal(chefAFinishEvent.details.locationId, "counter-a");
  assert.equal(chefBFinishEvent.details.locationId, "counter-b");
});

test("a rejected resource operation is atomic and records an explanation", () => {
  const chef = level0.chefs[0];
  const instruction = chef.instructions[1];
  const initial = createInitialState(level0);
  const state = {
    ...initial,
    phase: "playing",
    chefs: {
      ...initial.chefs,
      [chef.id]: { ...initial.chefs[chef.id], currentInstructionIndex: 1 },
    },
    resources: {
    ...initial.resources,
      tomato: {
        ...initial.resources.tomato,
        quantity: 0,
      },
    },
  };

  const result = executeOperation(state, instruction.operation, {
    level: level0,
    chef,
    instruction,
    scheduleIndex: 1,
    eventOrder: 0,
  });

  assert.equal(result.accepted, false);
  assert.equal(result.state.phase, "failed");
  assert.equal(result.state.resources.tomato.quantity, 0);
  assert.deepEqual(result.state.chefs[chef.id].heldResources, {});
  assert.equal(result.events[0].type, "operation-rejected");
  assert.equal(result.events[0].details.resourceId, "tomato");
  assert.equal(result.events[0].details.availableQuantity, 0);
});

test("playback presents execution events sequentially", async () => {
  const presentedEventIds = [];

  const result = await runPlayback(
    level0,
    createCompleteSchedule(),
    async (event) => {
      presentedEventIds.push(event.id);
      await Promise.resolve();
    },
  );

  assert.equal(result.state.phase, "completed");
  assert.deepEqual(
    presentedEventIds,
    result.events.map((event) => event.id),
  );
});
