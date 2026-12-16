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
    const moduleSpacing = 1.15;
    const knifeOffset = 0.68;
    const leftWorkstationX = -moduleSpacing * 1.5;
    const rightWorkstationX = moduleSpacing * 1.5;
    const leftOuterCabinetX = leftWorkstationX - moduleSpacing;
    const leftInnerCabinetX = leftWorkstationX + moduleSpacing;
    const rightInnerCabinetX = rightWorkstationX - moduleSpacing;
    const rightOuterCabinetX = rightWorkstationX + moduleSpacing;
    const sinkX = leftOuterCabinetX - moduleSpacing;
    const stoveX = rightOuterCabinetX + moduleSpacing;
    const workstationsZ = 1.5;
    const chefsZ = 0.5;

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
    const leftCounter = createCounter("counter-a", -knifeOffset);
    leftCounter.position.set(leftWorkstationX, 0, workstationsZ);

    const rightCounter = createCounter("counter-b", knifeOffset);
    rightCounter.position.set(rightWorkstationX, 0, workstationsZ);

    const leftOuterCabinet = createIngredient(
        "/assets/furniture/kitchenCabinet.glb",
        1.2
    );
    leftOuterCabinet.name = "furniture:cabinet-left-outer";
    leftOuterCabinet.position.set(leftOuterCabinetX, 0, workstationsZ);

    const leftInnerCabinet = createIngredient(
        "/assets/furniture/kitchenCabinet.glb",
        1.2
    );
    leftInnerCabinet.name = "furniture:cabinet-left-inner";
    leftInnerCabinet.position.set(leftInnerCabinetX, 0, workstationsZ);

    const rightInnerCabinet = createIngredient(
        "/assets/furniture/kitchenCabinet.glb",
        1.2
    );
    rightInnerCabinet.name = "furniture:cabinet-right-inner";
    rightInnerCabinet.position.set(rightInnerCabinetX, 0, workstationsZ);

    const rightOuterCabinet = createIngredient(
        "/assets/furniture/kitchenCabinet.glb",
        1.2
    );
    rightOuterCabinet.name = "furniture:cabinet-right-outer";
    rightOuterCabinet.position.set(rightOuterCabinetX, 0, workstationsZ);

    const sink = createIngredient(
        "/assets/furniture/kitchenSink.glb",
        1.2 * (0.49 / 0.45)
    );
    sink.name = "furniture:sink";
    sink.position.set(sinkX, 0, workstationsZ);

    const stove = createIngredient(
        "/assets/furniture/kitchenStove.glb",
        1.2
    );
    stove.name = "furniture:stove";
    stove.position.set(stoveX, 0, workstationsZ);

    kitchen.add(
        sink,
        leftOuterCabinet,
        leftCounter,
        leftInnerCabinet,
        rightInnerCabinet,
        rightCounter,
        rightOuterCabinet,
        stove
    );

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

    const plantLeft = createIngredient(
        "/assets/furniture/pottedPlant.glb",
        0.8
    );
    plantLeft.name = "furniture:plant-left";
    plantLeft.position.set(-5.2, 0, pantry.position.z);
    plantLeft.scale.set(3, 2.5, 3);

    const plantRight = createIngredient(
        "/assets/furniture/pottedPlant.glb",
        0.8
    );
    plantRight.name = "furniture:plant-right";
    plantRight.position.set(5.2, 0, pantry.position.z);
    plantRight.scale.set(3, 2.5, 3);

    kitchen.add(plantRight, plantLeft);

    // Chefs
    const chefA = createChef("chef-a", "#4f8fd8");
    chefA.position.set(leftWorkstationX, 0, chefsZ)

    const chefB = createChef("chef-b", "#e98245")
    chefB.position.set(rightWorkstationX, 0, chefsZ)

    kitchen.add(chefA);
    kitchen.add(chefB);

    // add anchors
    kitchen.add(
        createLocationAnchor("chef-a-start", leftWorkstationX, chefsZ),
        createLocationAnchor("chef-b-start", rightWorkstationX, chefsZ),
        createLocationAnchor("pantry-left", -0.9, -2.8),
        createLocationAnchor("pantry-right", 0.9, -2.8),
        createLocationAnchor("counter-a", leftWorkstationX, chefsZ),
        createLocationAnchor("counter-b", rightWorkstationX, chefsZ),
    );
    return kitchen;
}
