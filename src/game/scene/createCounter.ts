import * as THREE from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";

export function createCounter() : THREE.Group {
    const counter = new THREE.Group();

    const baseHeight = 1.2;
    const topHeight = 0.18;

    const baseGeometry = new RoundedBoxGeometry(
        3,
        baseHeight,
        0.7,
        4,
        0.1
    );

    const baseMaterial = new THREE.MeshStandardMaterial({
        color: "#a85f37",
        roughness: 0.8,
    });

    const base = new THREE.Mesh(
        baseGeometry,
        baseMaterial
    );
    base.position.y = baseHeight / 2;
    base.castShadow = true;
    base.receiveShadow = true;

    const topGeometry = new RoundedBoxGeometry(
        3.2, 
        topHeight,
        0.9,
        4,
        0.12
    );

    const topMaterial = new THREE.MeshStandardMaterial({
        color: "#f4d4ad",
        roughness: 0.72,
    });

    const top = new THREE.Mesh(
        topGeometry,
        topMaterial
    );

    top.position.y = baseHeight + topHeight / 2;
    top.castShadow = true;
    top.receiveShadow = true;

    counter.add(base);
    counter.add(top);

    return counter;
}