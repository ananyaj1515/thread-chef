import { getNextInstruction } from "../engine";
import type { LevelDefinition, ScheduleEntry } from "../engine/types";


export function renderPlanningPanel(
    level: LevelDefinition,
    schedule: ScheduleEntry[],
    locked = false,
): string {
    return level.chefs
        .map((chef) => {
            const nextInstruction = getNextInstruction(level, schedule, chef.id);
            const instructionCards = chef.instructions.map((instruction) => {
                const isScheduled = schedule.some(
                    (entry) =>
                        entry.chefId === chef.id
                        && entry.instructionId === instruction.id,
                );
                const isNext = instruction.id === nextInstruction?.id;
                const cardState = isScheduled
                    ? "is-complete"
                    : isNext
                        ? "is-next"
                        : "is-locked";
                return `
                    <button
                        class="instruction-card ${cardState}"
                        data-chef-id="${chef.id}"
                        data-instruction-id="${instruction.id}"
                        ${isNext && !locked ? "" : "disabled"}
                    >
                        <span>${instruction.label}</span>
                            ${isScheduled ? "<span>✓</span>" : ""}
                    </button>
                `;
            }) 
            .join("");
            
            return `
                <section
                    class="chef-instructions"
                    style="--chef-color: ${chef.color}"
                >
                <h3>
                    ${chef.name}
                </h3>

                <div class="instruction-list">
                    ${instructionCards}
                </div>
                </section>
            `;
        })
        .join("");
    }
