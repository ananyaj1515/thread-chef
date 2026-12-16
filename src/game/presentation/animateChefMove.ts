import * as THREE from "three";

export function animateChefMove(kitchen: THREE.Group, chefId: string, destinationId: string, duration=900): Promise<void> {
    const chef = kitchen.getObjectByName(chefId);
    const destination = kitchen.getObjectByName(`location:${destinationId}`);

    if (!chef){
        throw new Error(`Unknown chef: ${chefId}`);
    }

    if (!destination) {
        throw new Error(`Unknown location: ${destinationId}`);
    }

    const startPosition = chef.position.clone();
    const endPosition = destination.position.clone();

    const direction = endPosition.clone().sub(startPosition);

    chef.rotation.y = Math.atan2(direction.x, direction.z);

    return new Promise((resolve) => {
        const startTime = performance.now();

        function update(currentTime: number): void {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            const easedProgress = progress * progress * (3 - 2 * progress);
            
            chef?.position.lerpVectors(startPosition, endPosition, easedProgress);

            if (progress < 1) {
                requestAnimationFrame(update);
                return;
            }

            chef?.position.copy(endPosition);
            resolve();
        }
        requestAnimationFrame(update);
    });
} 