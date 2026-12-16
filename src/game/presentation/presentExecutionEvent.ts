import * as THREE from "three";
import type { ExecutionEvent } from "../engine";
import { animateChefMove } from "./animateChefMove";
import { animateResourcePickup } from "./animateResourcePickup";
import { animatePrepareDish } from "./animatePrepareDish";
import { animateChefFinish } from "./animateChefFinish";

function wait(milliseconds: number): Promise<void> {
    return new Promise((resolve) => {
        window.setTimeout(resolve, milliseconds)
    })
}

export async function presentExecutionEvent(kitchen:THREE.Group, event: ExecutionEvent) : Promise<void> {
    if (event.type != "operation-completed") {
        await wait(300);
        return;
    }

    const operationType = event.details.operationType;
    if (operationType == "move") {
        const destinationId = event.details.destinationId;
        if (typeof destinationId !== "string") {
            throw new Error("Move event has no destination id");
        }

        await animateChefMove(kitchen, event.chefId, destinationId);
        return;
    }

    if (operationType == "consume-resource") {
        const resourceId = event.details.resourceId;
        if (typeof resourceId !== "string") {
            throw new Error("Resource event has no resource ID");
        }

        await animateResourcePickup(kitchen, resourceId, event.chefId);
        return;
    }

    if (operationType == "prepare-dish") {
        const resourceId = event.details.resourceId;
        const counterId = event.details.locationId;

        if (typeof resourceId !== "string" || typeof counterId !== "string") {
            throw new Error("Prepare event is missing its resource or counter ID");
        }

        await animatePrepareDish(kitchen, event.chefId, resourceId, counterId);
        return;
    }

    if (operationType == "finish") {
        const counterId = event.details.locationId;
        if (typeof counterId !== "string") {
            throw new Error("Finish event is missing its counter ID");
        }

        await animateChefFinish(kitchen, event.chefId, counterId);
        return;
    }
    await wait(400);
}
