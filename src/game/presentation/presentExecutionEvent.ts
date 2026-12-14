import * as THREE from "three";
import type { ExecutionEvent } from "../engine";
import { animateChefMove } from "./animateChefMove";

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
            throw new Error("Move event has no destinatoin id");
        }

        await animateChefMove(kitchen, event.chefId, destinationId);
        return;
    }
    await wait(400);
}