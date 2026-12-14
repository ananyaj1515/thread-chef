import * as THREE from "three";
import { createCounter } from "./createCounter";
import { createRoom } from "./createRoom";
import { createPantry } from "./createPantry";
import { createChef } from "./createChef";
import { createIngredient } from "./createIngredient";

export function createKitchen() : THREE.Group {

    // kitchen dimensions
    const floorWidth = 13; // x
    const floorDepth = 9; // z
    const floorThickness = 0.4; // y

    const wallHeight = 2;
    const wallThickness = 0.4;

    const kitchen = new THREE.Group();

    function createLocationAnchor(id: string, x: number, z: number) : THREE.Object3D { // y is to 0
        const anchor = new THREE.Object3D();

        anchor.name = `location:${id}`;
        anchor.position.set(x, 0, z);

        return anchor;
    }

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
    const leftCounter = createCounter("counter-a");
    leftCounter.position.set(-2, 0, 1.5);

    const rightCounter = createCounter("counter-b");
    rightCounter.position.set(2, 0, 1.5);

    kitchen.add(leftCounter);
    kitchen.add(rightCounter);

    // Pantry
    const pantry = createPantry([
        {
            id: "tomato",
            modelPath: "/assets/food/tomato.glb",
            height: 0.45,
        },
        {
            id: "broccoli",
            modelPath: "/assets/food/broccoli.glb",
            height: 0.45,
        },
        {
            id: "pizza-box",
            modelPath: "/assets/food/pizza-box.glb",
            height: 0.45,
        },
    ]);
    pantry.position.z =  (- floorDepth / 2) + wallThickness * 2;
    kitchen.add(pantry);

    // Furniture along the pantry wall
    const lamp = createIngredient(
        "/assets/furniture/lampRoundFloor.glb",
        2
    );
    lamp.name = "furniture:lamp";
    lamp.position.set(-5.2, 0, pantry.position.z);

    const plant = createIngredient(
        "/assets/furniture/pottedPlant.glb",
        1.15
    );
    plant.name = "furniture:plant";
    plant.position.set(5.2, 0, pantry.position.z);

    kitchen.add(lamp, plant);

    // Chefs
    const chefA = createChef("chef-a", "#4f8fd8");
    chefA.position.set(-2, 0, 0.5)

    const chefB = createChef("chef-b", "#e98245")
    chefB.position.set(2, 0, 0.5)

    kitchen.add(chefA);
    kitchen.add(chefB);

    // add anchors
    kitchen.add(
        createLocationAnchor("chef-a-start", -2, 0.5),
        createLocationAnchor("chef-b-start", 2, 0.5),
        createLocationAnchor("pantry-left", -0.9, -2.8),
        createLocationAnchor("pantry-right", 0.9, -2.8),
        createLocationAnchor("counter-a", -2, 0.5),
        createLocationAnchor("counter-b", 2, 0.5),
    );
    return kitchen;
}
