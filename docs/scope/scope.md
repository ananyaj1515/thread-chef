# Scope: Thread Chefs Level 0

Thread Chefs is a browser game that teaches scheduling through two chefs sharing a kitchen. This scope covers the smallest complete Level 0, where you plan both chefs' instructions and watch the schedule run.

**Build approach:** Skateboard (finish the smallest usable Level 0, then grow it).
**Workflow:** Alpha (run `/check verify` after `/develop`). The project default level of rigor. `/architect` is the recommended first stop when a real decision is still open, but you can skip it when the accepted architecture already answers the question.

_These are recommendations to keep your build orderly, not requirements. You decide when a feature is done._

## At a glance

| # | Feature | Phase | Status |
|---|---|---|---|
| 1 | Kitchen scene and page shell | Existing foundation | in-progress |
| 2 | Gameplay engine foundation | Foundation | in-progress |
| 3 | Level 0 planning experience | Release 1 | planned |
| 4 | Level 0 playback and presentation | Release 1 | planned |

## Existing foundation

### 1. Kitchen scene and page shell · in-progress

The project already renders the room, pantry, counters, ingredients, and two chefs. The page also provides panels for instructions and the execution timeline.

**Done when:** the kitchen has the intended rounded visual style, loads its assets, responds to resizing, and provides stable named scene objects for gameplay presentation.

- [ ] Finish it: `/develop kitchen scene and page shell`
- [ ] Verify it: `/check verify kitchen scene and page shell`

Code in `src/main.ts` and `src/game/scene/`

## Foundations

### 2. Gameplay engine foundation · in-progress

Create the data definitions and pure state transitions that every level will share. This is the logical game and remains independent from Three.js and the page.

**Done when:** Level 0 can create its initial game state, validate a complete schedule, execute its four operation types, produce execution events, and reset deterministically.

- [x] Decide the architecture (spec): `/architect gameplay architecture`
- [x] Scaffold from the decision: `/develop gameplay engine foundation`
- [ ] Verify it: `/check verify gameplay engine foundation`

Spec [0001](../specs/0001-thread-chefs-gameplay-architecture/index.md)

Code in `src/game/engine/`, `src/game/levels/level0.ts`, and `test/engine.test.mjs`

## Release 1: Smallest playable level

### 3. Level 0 planning experience · planned

Let the player build one complete interleaving by choosing the next valid instruction for either chef. Keep correction simple with Undo and Clear.

**Done when:** instruction cards enforce each chef's internal order, the timeline displays every choice, Undo and Clear work, and Play becomes available only for a complete valid schedule.

- [ ] Build it: `/develop Level 0 planning experience`
- [ ] Verify it: `/check verify Level 0 planning experience`

### 4. Level 0 playback and presentation · planned

Run the planned schedule automatically and translate simulation events into understandable movement, highlights, pantry updates, completion, failure, and reset behaviour.

**Done when:** Play locks editing and runs every scheduled instruction in order, the kitchen and interface reflect each event, and Reset restores the original Level 0 state.

- [ ] Build it: `/develop Level 0 playback and presentation`
- [ ] Verify it: `/check verify Level 0 playback and presentation`

## Deferred

These ideas remain outside the first playable level.

1. Race condition levels with separate read, calculate, and write operations.
2. Mutexes, semaphores, waiting, signalling, and deadlocks.
3. More ingredients, recipes, character animation, sound, and level selection.
4. Saved progress, accounts, analytics, and online features.

## Legend

**Next step:** use the first unfinished box for the feature you are working on.

**Status:** `planned` means not started, `in-progress` means some work or an accepted decision exists, and `done` means you chose to close the feature after its checks.

**Workflow:** Alpha means `/develop` includes its own build checks, followed by `/check verify` in the running game.

**Pointers:** a spec link records the accepted design. A code path records where the implementation lives.
