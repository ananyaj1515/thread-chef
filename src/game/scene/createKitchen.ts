import * as THREE from "three";
import { createCounter } from "./createCounter";
import { createRoom } from "./createRoom";
import { createPantry } from "./createPantry";

export function createKitchen() : THREE.Group {

    // kitchen dimensions
    const floorWidth = 13; // x
    const floorDepth = 9; // z
    const floorThickness = 0.4; // y

    const wallHeight = 2;
    const wallThickness = 0.4;

    const kitchen = new THREE.Group();

    // Room
    const room = createRoom(
        floorWidth,
        floorDepth,
        floorThickness,
        wallHeight,
        wallThickness
    );
    kitchen.add(room)

    // Counters
    const leftCounter = createCounter();
    leftCounter.position.set(-2.5, 0, 1.5);

    const rightCounter = createCounter();
    rightCounter.position.set(2.5, 0, 1.5);

    kitchen.add(leftCounter);
    kitchen.add(rightCounter);

    // Pantry
    const pantry = createPantry();
    pantry.position.z =  (- floorDepth / 2) + wallThickness * 2;
    kitchen.add(pantry);

    return kitchen;
}
