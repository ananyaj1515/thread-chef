import * as THREE from "three";
import { createCounter } from "./createCounter";
import { createRoom } from "./createRoom";

export function createKitchen() : THREE.Group {
    const kitchen = new THREE.Group();

    const room = createRoom()
    kitchen.add(room)

    const leftCounter = createCounter();
    leftCounter.position.set(-2.5, 0, 1.5);

    const rightCounter = createCounter();
    rightCounter.position.set(2.5, 0, 1.5);

    kitchen.add(leftCounter);
    kitchen.add(rightCounter);
    return kitchen;
}