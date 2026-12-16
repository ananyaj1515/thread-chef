import * as THREE from "three";

export function resetKitchenPresentations(kitchen: THREE.Group): void {
    for (const chefId of ["chef-a", "chef-b"]) {
        const chef = kitchen.getObjectByName(chefId);
        const start = kitchen.getObjectByName(`location:${chefId}-start`);

        if (chef && start) {
            chef.position.copy(start.position);
            chef.rotation.set(0, 0, 0);
        }
    }

    for (const resourceId of ["tomato", "broccoli"]) {
        const resource = kitchen.getObjectByName(`resource:${resourceId}`);

        if (!resource) continue;

        const initialParent = resource.userData.initialParent as 
            | THREE.Object3D
            | undefined;

        const initialPosition = resource.userData.initialPosition as 
            | THREE.Vector3
            | undefined;

        const initialScale = resource.userData.initialScale as
            | THREE.Vector3
            | undefined;

        if (initialParent && initialPosition && initialScale) {
            initialParent.attach(resource);
            resource.position.copy(initialPosition);
            resource.scale.copy(initialScale);
        }

        resource.visible = true;
        delete resource.userData.carriedBy;

    }

    const transientObjects: THREE.Object3D[] = [];

    kitchen.traverse((object) => {
        if (
            object.name.startsWith("chopped:") ||
            object.name.startsWith("dish:") ||
            object.name.startsWith("completion:")
        ) {
            transientObjects.push(object);
        }
    });

    for (const transientObject of transientObjects) {
        transientObject.removeFromParent();
    }
}
