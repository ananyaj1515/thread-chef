import * as THREE from "three";

export function animateResourcePickup(kitchen: THREE.Group, resourceId: string, chefId: string, duration=650): Promise<void> {
    const resource = kitchen.getObjectByName(`resource:${resourceId}`);
    const chef = kitchen.getObjectByName(chefId);

    if (!resource) {
        throw new Error(`Unknown resource: ${resourceId}`);
    }

    if (!chef) {
        throw new Error(`Unknown chef: ${chefId}`);
    }

    const movingResource = resource;
    const carryingChef = chef;

    movingResource.userData.initialParent = movingResource.parent;
    movingResource.userData.initialPosition = movingResource.position.clone();
    movingResource.userData.initialScale = movingResource.scale.clone();
    kitchen.attach(movingResource);
    
    const startPosition = movingResource.position.clone();
    const endPosition = carryingChef.position.clone().add(new THREE.Vector3(0, 1.1, 0));
    
    const startScale = movingResource.scale.clone();
    return new Promise((resolve) => {
        const startTime = performance.now();
        function update(currentTime: number): void {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const easedProgress = progress * progress * (3 - 2 * progress);

            movingResource.position.lerpVectors(
                startPosition,
                endPosition,
                easedProgress
            );

            movingResource.scale.copy(
                startScale.clone().multiplyScalar(
                    1 - easedProgress * 0.65,
                )
            )


            if (progress < 1) {
                requestAnimationFrame(update);
                return;
            }

            carryingChef.attach(movingResource);
            movingResource.position.set(
                0,
                1.05,
                0.35
            );
            movingResource.scale.copy(
                startScale.clone().multiplyScalar(0.9)
            );
            movingResource.userData.carriedBy = chefId;
            resolve();
        }
        requestAnimationFrame(update);
    });
}
