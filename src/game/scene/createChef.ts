import * as THREE from "three";

export function createChef(name: string, color: THREE.ColorRepresentation) : THREE.Group {
    const chef = new THREE.Group();

    chef.name = name;

    const bodyHeight = 0.9;
    const bodyRadius = 0.28;
    const headRaduis = 0.25;

    const bodyGeometry = new THREE.CapsuleGeometry(
        bodyRadius,
        bodyHeight,
        6,
        12
    );

    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.75,
    });

    const body = new THREE.Mesh(
        bodyGeometry,
        bodyMaterial
    );

    body.position.y = bodyRadius + bodyHeight / 2;
    
    const headGeometry = new THREE.SphereGeometry(
        headRaduis,
        16,
        12
    );

    const headMaterial = new THREE.MeshStandardMaterial({
        color: "#f2c6a0",
        roughness: 0.8
    });

    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = bodyHeight + bodyRadius * 2 + headRaduis;

    body.castShadow = true;
    body.receiveShadow = true;

    chef.add(body);
    chef.add(head);
    
    return chef;
}