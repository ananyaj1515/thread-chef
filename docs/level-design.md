# Thread Chefs Campaign Design

## Core player actions

Advanced levels use six challenge types.

| Challenge | Player task |
|---|---|
| Observe | Run a guided schedule and watch the failure |
| Predict | Select every possible final value or outcome |
| Construct | Build a schedule that reaches a requested state |
| Diagnose | Explain a race, blocked chef, or deadlock |
| Repair | Move locks, reorder operations, or add synchronization |
| Prove | Verify the repair against every possible interleaving |

Most concepts receive several levels, moving from visual understanding to classroom style reasoning.

## World 0: Scheduling Basics

### Level 0: First Shift

**Status:** Built

**Kitchen setup:** Chef A prepares tomato. Chef B prepares broccoli.

**Programs:**

```text
Walk to pantry
Collect ingredient
Walk to counter
Prepare dish
Finish
```

**Player task:** Construct any complete valid schedule.

**Concepts:**

1. Processes have ordered instructions.
2. Instructions from different processes may interleave.
3. A schedule differs from observed execution.
4. Each process preserves its internal order.

**Success:** Both dishes finish and the kitchen resets correctly.

## World 1: Unsynchronized Shared State

### Level 1: Salty Soup

**Kitchen setup:** One soup needs exactly one additional salt shake.

**Chef programs:**

```text
Taste soup
Record salt level locally
Decide whether salt is needed
Add salt if needed
```

**Challenge phases:**

1. Observe both chefs tasting before either adds salt.
2. Predict the final salt level.
3. Construct a schedule that oversalts the soup.
4. Explain which observations became stale.

**Concept:** Check then act race and stale reads.

**Failure:** Both chefs observe bland soup and both add salt.

### Level 2: Salt Possibilities

**Kitchen setup:** Shared soup salt level starts at zero.

**Programs:**

```text
Chef A                 Chef B
read salt into a       read salt into b
a = a + 1              b = b + 1
write a to salt        write b to salt
```

**Player tasks:**

1. Select every possible final value.
2. Construct one schedule for each possible value.
3. Mark impossible values.
4. Compare local values with shared state.

**Concept:** Reasoning about possible outputs.

**Expected outcomes:** The exact set depends on the program, but each selected value requires a witness schedule.

### Level 3: Last Tomato

**Kitchen setup:** One tomato remains.

**Programs:**

```text
Read shared quantity
Check local quantity
Calculate new quantity
Write shared quantity
Receive tomato
```

**Player tasks:**

1. Predict whether both chefs can receive the tomato.
2. Construct the duplicate allocation schedule.
3. Identify the stale local values.
4. Explain why the final pantry quantity may still appear valid.

**Concept:** Non atomic read, modify, write.

### Level 4: Order Counter

**Kitchen setup:** Both chefs complete an order and update the shared order board.

**Programs:**

```text
Read completed orders
Add one locally
Write completed orders
```

**Player tasks:**

1. Determine every possible final count.
2. Produce a schedule ending at one.
3. Produce a schedule ending at two.
4. Explain the lost update.

**Concept:** Classic lost update.

### Level 5: Hidden Recipe Steps

**Kitchen setup:** The interface initially displays:

```text
completedOrders += 1
```

**Player tasks:**

1. Expand the statement.
2. Reveal its read, calculate, and write operations.
3. Find the context switch that creates the race.
4. Predict possible outputs.

**Concept:** One source statement is not necessarily one atomic instruction.

## World 2: Locks and Critical Sections

### Level 6: Covered Pot

**Kitchen setup:** The soup pot has one shared lid acting as a mutex.

**Programs:**

```text
Acquire pot lid
Taste soup
Decide
Add salt if needed
Release pot lid
```

**Player tasks:**

1. Run several schedules.
2. Observe the second chef waiting.
3. Identify the critical section.
4. Confirm that every schedule preserves the salt target.

**Concept:** Mutex ownership and mutual exclusion.

### Level 7: Lid Too Late

**Programs:**

```text
Taste soup
Decide
Acquire pot lid
Add salt if needed
Release pot lid
```

**Player tasks:**

1. Find a schedule that oversalts the soup.
2. Explain why the lock did not prevent the race.
3. Move the lock acquisition before Taste.
4. Prove the repaired program safe.

**Concept:** Insufficient critical section.

### Level 8: Two Pantry Keys

**Kitchen setup:** Both chefs access one pantry but use differently colored keys.

**Programs:**

```text
Chef A locks red key
Chef B locks blue key
Both access the same pantry
```

**Player tasks:**

1. Enter both chefs into the pantry simultaneously.
2. Identify why neither lock protects the shared resource.
3. Replace both locks with one shared pantry lock.
4. Verify mutual exclusion.

**Concept:** Every participant must use the same lock.

### Level 9: Repair the Recipe

**Player interface:** Drag Acquire and Release instructions around a program.

**Player tasks:**

1. Place the smallest correct critical section.
2. Avoid leaving shared operations outside the lock.
3. Avoid putting unrelated work inside the lock.
4. Run automatic interleaving verification.

**Concept:** Lock placement and critical section boundaries.

### Level 10: The Overlocked Kitchen

**Kitchen setup:** One global kitchen lock protects the pantry, stove, sink, and counters.

**Player tasks:**

1. Confirm that the program is correct.
2. Observe that only one chef can work anywhere.
3. Replace the global lock with resource specific locks.
4. Preserve correctness while increasing concurrency.

**Concept:** Lock granularity and the difference between safety and useful concurrency.

## World 3: Deadlock

### Level 11: Knife and Stove

**Programs:**

```text
Chef A                 Chef B
Acquire knife          Acquire stove
Acquire stove          Acquire knife
Cook                    Cook
Release stove          Release knife
Release knife          Release stove
```

**Player tasks:**

1. Decide whether deadlock is possible.
2. Construct the deadlocking schedule.
3. Identify what each chef holds.
4. Identify what each chef is waiting for.
5. Complete the wait graph.

**Concept:** Circular wait and hold and wait.

### Level 12: Lock Order

**Player tasks:**

1. Repair Knife and Stove.
2. Give both chefs the same acquisition order.
3. Test several schedules.
4. Run exhaustive interleaving verification.

**Concept:** Global lock ordering.

### Level 13: Three Tool Trouble

**Kitchen setup:** Three chefs share a knife, stove, and soup pot.

**Player tasks:**

1. Read three longer process sequences.
2. Determine whether a wait cycle is reachable.
3. Construct the cycle if possible.
4. Mark the edges in the wait graph.
5. Repair the programs.

**Concept:** Deadlock involving three processes and three resources.

### Level 14: Possible or Impossible

**Challenge format:** Classroom style pseudocode with several branches.

**Player tasks:**

1. Decide whether deadlock is reachable.
2. If yes, provide a witness schedule.
3. If no, explain which condition prevents it.
4. Identify impossible resource states.

**Concept:** Reachability reasoning rather than merely recognizing a familiar pattern.

## World 4: Semaphores and Bounded Resources

### Level 15: Two Burner Rush

**Kitchen setup:** Three chefs share two burners.

**Programs:**

```text
Acquire burner permit
Cook
Release burner permit
```

**Player tasks:**

1. Predict how many chefs can cook simultaneously.
2. Schedule two chefs onto the burners.
3. Observe the third chef waiting.
4. Verify that the waiting chef resumes after Release.

**Concept:** Counting semaphore.

### Level 16: Phantom Burner Permit

**Bug:** A chef releases a permit without acquiring one, or releases twice.

**Player tasks:**

1. Increase the permit count above the real burner count.
2. Put three chefs onto two burners.
3. Diagnose the permit mismatch.
4. Repair the release logic.

**Concept:** Semaphore over release and broken resource accounting.

### Level 17: Service Window

**Kitchen setup:** One chef produces dishes. Another serves them. The window has two slots.

**Producer:**

```text
Wait for empty slot
Prepare dish
Place dish in window
Signal full slot
```

**Consumer:**

```text
Wait for full slot
Take dish
Signal empty slot
Serve dish
```

**Player tasks:**

1. Prevent taking from an empty window.
2. Prevent placing into a full window.
3. Predict possible queue sizes.
4. Diagnose missing signals.
5. Repair incorrect semaphore order.

**Concept:** Producer consumer and bounded buffers.

### Level 18: Service Window Outcomes

**Player tasks:**

1. Read longer producer and consumer sequences.
2. Determine every possible final queue size.
3. Construct schedules for requested queue states.
4. Decide whether either process can remain blocked forever.

**Concept:** Exam style semaphore trace reasoning.

## World 5: Waiting, Signaling, and Barriers

### Level 19: Soup Before Garnish

**Chef A:**

```text
Prepare soup
Set soup-ready
Signal soup-ready
```

**Chef B:**

```text
Prepare garnish
Wait for soup-ready
Add garnish
```

**Player tasks:**

1. Schedule Chef B to arrive first.
2. Observe Chef B waiting.
3. Signal from Chef A.
4. Confirm Chef B resumes.

**Concept:** Condition synchronization.

### Level 20: The Lost Dinner Bell

**Bug:** The signal happens before the waiter begins waiting, without durable shared state.

**Player tasks:**

1. Construct a permanently waiting execution.
2. Explain why the signal was lost.
3. Add or check a persistent readiness condition.
4. Prove that both signal orders work.

**Concept:** Lost wakeup and the relationship between state and notification.

### Level 21: All Dishes Ready

**Kitchen setup:** Three chefs must reach plating before service begins.

**Programs:**

```text
Prepare dish
Arrive at barrier
Wait for all chefs
Serve
```

**Player tasks:**

1. Predict which chefs block.
2. Schedule the final arrival.
3. Observe every chef being released.
4. Explain why a barrier differs from a mutex.

**Concept:** Barrier synchronization.

### Level 22: Broken Countdown

**Bugs:**

```text
One chef forgets to report completion
One chef reports completion twice
Countdown starts at the wrong value
```

**Player tasks:**

1. Predict whether service begins.
2. Construct the failing schedule.
3. Diagnose the incorrect count.
4. Repair the countdown.

**Concept:** Countdown event correctness.

## World 6: Final Challenges

### Level 23: Dinner Rush

**Kitchen setup:**

```text
Three chefs
Two burners
One soup pot
One knife
Two service window slots
Several orders
```

**Player tasks:**

1. Predict selected shared values.
2. Avoid stale reads.
3. Manage lock ordering.
4. Use burner permits.
5. Coordinate the service window.
6. Avoid deadlock.
7. Finish every order.

**Concept:** Combining all core synchronization mechanisms.

### Level 24: Head Chef Exam

This level resembles a classroom assessment.

**Round 1: Predict**

```text
Select every possible final value
```

**Round 2: Construct**

```text
Build a schedule that demonstrates each selected value
```

**Round 3: Diagnose**

```text
Identify races, blocked chefs, and wait graph cycles
```

**Round 4: Repair**

```text
Move locks, reorder acquisition, and add missing signals
```

**Round 5: Prove**

```text
Run every bounded interleaving and verify the invariants
```

## Interface additions required

The advanced campaign needs more than the current scheduling interface.

### Program view

Show each chef's pseudocode beside the kitchen action:

```text
Taste soup          localSalt = salt
Add salt            salt = localSalt + 1
Take lid            lock(potMutex)
Wait                 wait(soupReady)
```

### Variable inspector

Display:

```text
Shared values
Local values for each chef
Lock owners
Semaphore permits
Waiting chefs
Queue contents
```

### Question panel

Support answers such as:

```text
Select all possible values
Yes or no, can it deadlock?
Which chef owns this resource?
Which line should move?
Which schedules prove your answer?
```

### Program repair mode

Allow the player to:

```text
Move Acquire and Release
Reorder lock acquisition
Choose a shared lock
Insert Wait or Signal
Change semaphore capacity
```

### Interleaving explorer

For small programs, enumerate bounded schedules and report:

```text
Reachable final values
Failure states
Deadlocks
Invariant violations
Witness schedules
```

## Recommended implementation order

1. Polish Level 0.
2. Add shared and local variables.
3. Add prediction questions and target outcomes.
4. Build Salty Soup.
5. Add statement expansion.
6. Build Last Tomato and Order Counter.
7. Add locks and blocked chef states.
8. Build the three pot lid levels.
9. Add program repair mode.
10. Add exhaustive bounded interleaving verification.
11. Continue into deadlocks, semaphores, conditions, and barriers.

The immediate next playable slice should be Salty Soup with three phases: observe the stale read, predict the final salt value, and construct the oversalting schedule.
