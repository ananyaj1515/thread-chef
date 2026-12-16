import * as THREE from "three";
import { createIngredient } from "./createIngredient";

export function createCounter(
    id: "counter-a" | "counter-b",
    knifeCabinetOffsetX: number
) : THREE.Group {
    const counter = new THREE.Group();
    counter.name = id;

    const worktopHeight = 1.2;
    const cabinet = createIngredient(
        "/assets/furniture/kitchenCabinet.glb",
        worktopHeight
    );
    cabinet.name = `${id}:cabinet`;

    const cuttingBoard = createIngredient(
        "/assets/food/cutting-board.glb",
        0.08
    );

    cuttingBoard.name = `${id}:cutting-board`;
    cuttingBoard.position.set(
        0,
        worktopHeight,
        0
    );
    cuttingBoard.rotation.y = Math.PI / 2;

    const knife = createIngredient(
        "/assets/food/cooking-knife.glb",
        0.06
    );

    knife.name = `${id}:knife`;
    knife.position.set(
        knifeCabinetOffsetX,
        worktopHeight,
        0
    );
    knife.rotation.y = Math.PI / 2;

    counter.add(cabinet, knife, cuttingBoard);
    return counter;
}
