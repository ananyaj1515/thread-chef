# Rationale for Thread Chefs gameplay architecture

## Context

Thread Chefs is an educational browser game for learning threads, interleaving, race conditions, locks, deadlocks, semaphores, and related operating systems concepts through a kitchen metaphor.

The project already has a Three.js kitchen, one pantry, two counters, ingredient loading, and chef placeholders. Earlier gameplay ideas existed across chat conversations, but the repository had no authoritative gameplay architecture or data model. Types proposed during those conversations were examples rather than accepted contracts.

The first architectural need is a stable boundary between level content, scheduling, logical simulation, and visual playback. Later levels must expose increasingly detailed operations without tying correctness to Three.js animation frames.

## Options considered

### Shared engine with data defined levels

Each level supplies content and starting values. Shared systems build schedules, execute operations, record events, and drive presentation.

This option was selected because it supports progressive teaching while preserving one consistent interaction model.

### Separate custom implementation for every level

Each level would own its interface, state, and execution code.

This would make the first level faster to prototype, but scheduling, reset, event history, validation, and playback would be duplicated. Synchronization behaviour would become inconsistent across the campaign.

### Shared engine with arbitrary custom callbacks

Level definitions would provide functions for custom behaviour.

This is flexible, but hides logical rules inside code that the engine cannot inspect or validate. It would weaken the educational value of explicit operations and make level correctness harder to test.

### Immediate step execution

Clicking a chef or instruction would execute it immediately, similar to an adversarial thread scheduler.

The chosen interaction instead separates planning from playback. The player constructs the complete interleaving first, then watches it run. This makes the schedule visible as an artifact that can be inspected before and after execution.

### Drag based timeline editing

The player would drag and reorder entries directly.

This is visually engaging, but requires more validation to preserve each chef's internal instruction order. The first version uses next valid instruction cards, undo last, and clear schedule.

## Rationale

The simulation must be the authority because synchronization outcomes depend on exact logical ordering, not animation duration or frame rate. A pure state transition model provides deterministic playback, direct tests, reliable reset, and clear failure explanations.

The level model separates player facing instructions from operations. This lets the tutorial show natural kitchen language while later levels expose read, calculate, and write steps that reveal non atomic behaviour.

Schedule entries and execution events remain separate because a plan and its observed outcome are different concepts. One instruction can produce several events, block, or fail. Preserving both makes comparison and explanation possible.

Named locations keep simulation data independent from Three.js. The presentation may change a kitchen layout or asset without changing the meaning of `pantry-left` or `counter-a`.

The project will grow level by level. Level 0 proves the full planning and playback loop with only move, consume resource, prepare dish, and finish operations. More advanced operation types enter the shared engine only when a learning objective requires them.

## References

### Project sources

1. Existing source files under `src/game/scene/` establish the current Three.js kitchen, pantry, counters, ingredients, and chef components.
2. The prior game design chat, `Evaluate Thread Chefs Game Idea`, established the kitchen metaphor, adversarial scheduling inspiration, and progression toward race conditions and repair.

### Practices and standards

1. Pure simulation state remains separate from presentation state.
2. Level data uses stable IDs and explicit operations rather than arbitrary callbacks.
3. Planned schedules remain separate from actual execution histories.

### Links

1. [Three.js Object3D documentation](https://threejs.org/docs/pages/Object3D.html), the base hierarchy, transform, and child management model used by scene objects.
2. [Three.js Group documentation](https://threejs.org/docs/pages/Group.html), the semantic grouping model used for kitchens, pantry parts, ingredients, and chefs.
3. [Three.js AnimationMixer documentation](https://threejs.org/docs/pages/AnimationMixer.html), the optional presentation animation controller for future rigged chef assets.
4. [Deadlock Empire](https://deadlockempire.github.io/), the official educational game reference for player controlled thread scheduling, synchronization failures, undo, and reset.
