import type * as THREE from "three";

export function animateChefWork(kitchen: THREE.Group, chefId: string, duration=900): Promise<void> {
    const chef = kitchen.getObjectByName(chefId);

    if (!chef) {
        throw new Error(`Unknown chef: ${chefId}`);
    }

    const workingChef = chef;
    const initialY = workingChef.position.y;
    const initialRotation = workingChef.rotation.z;

    return new Promise((resolve) => {
        const startTime = performance.now()

        function update(currentTime: number): void {
            const progress = Math.min((currentTime - startTime) / duration, 1);

            const wave = Math.sin(progress * Math.PI * 6);

            workingChef.position.y = initialY + Math.abs(wave) * 0.6;
            workingChef.rotation.z = initialRotation + wave * 0.08

            if (progress < 1) {
                requestAnimationFrame(update);
                return;
            }

            workingChef.position.y = initialY;
            workingChef.rotation.z = initialRotation;

            resolve();
        }

        requestAnimationFrame(update)
    });
}