import type { LevelDefinition, ScheduleEntry } from "../engine";

export function renderTimelinePanel(
    level: LevelDefinition,
    schedule: ScheduleEntry[],
    activeInstructionId: string | null = null,
): string {
    if (schedule.length == 0) {
        return "<p>No instructions scheduled yet.</p>"
    }

    return `
        <ol class="timeline-list">
            ${schedule
                .map((entry) => {
                    const chef = level.chefs.find((candidate) => entry.chefId === candidate.id);
                    const instruction = chef?.instructions.find(
                        (candidate) => candidate.id === entry.instructionId,
                    );

                    if (!chef || !instruction) {
                        return "";
                    }
                    
                    return `
                        <li class="timeline-entry ${entry.instructionId === activeInstructionId ? "is-active" : ""}">
                            <span style="color: ${chef.color}">
                                ${chef.name}
                            </span>
                            <span>${instruction.label}</span>
                        </li>
                    `;
                })
                .join("")
            }
        </ol>
    `;
}
