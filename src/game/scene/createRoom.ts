import * as THREE from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import { createCheckerTexture } from "./createCheckerTexture";

export function createRoom() : THREE.Group {
    const room = new THREE.Group();

    // floor dimensions
    const floorWidth = 13; // x
    const floorDepth = 9; // z
    const floorThickness = 0.4; // y

    // wall dimensions
    const wallHeight = 2;
    const wallThickness = 0.4;

    // roundedness
    const segments = 4;
    const radius = 0.1;
    // Floor
    const floorGeometry = new RoundedBoxGeometry(
      floorWidth + wallThickness,
      floorThickness,
      floorDepth,
      segments,
      radius
    );
    const checkerTexture = createCheckerTexture();
    const floorMaterial = new THREE.MeshStandardMaterial({
      map: checkerTexture,
      roughness: 0.9,
    });
    
    const floor = new THREE.Mesh(
      floorGeometry,
      floorMaterial
    );
    
    floor.position.set(0, -floorThickness / 2, 0);
    room.add(floor);

    // Walls
    const backWallGeometry = new RoundedBoxGeometry(
        floorWidth + (wallThickness),
        wallHeight,
        wallThickness,
        segments,
        radius
    );

    const wallMaterial = new THREE.MeshStandardMaterial({
    color: "#7f472d",
    roughness: 0.86,
    });

    const backWall = new THREE.Mesh(
    backWallGeometry,
    wallMaterial
    );
    backWall.position.set(
    0, wallHeight / 2, -floorDepth / 2
    );
    room.add(backWall);

    const wallGeometry = new RoundedBoxGeometry(
    wallThickness,
    wallHeight,
    floorDepth,
    segments,
    radius
    );

    const leftWall = new THREE.Mesh(
    wallGeometry,
    wallMaterial
    );


    leftWall.position.set(
    -floorWidth / 2,
    wallHeight / 2,
    0
    );

    room.add(leftWall);

    const rightWall = new THREE.Mesh(
    wallGeometry,
    wallMaterial
    );

    rightWall.position.set(
    floorWidth / 2,
    wallHeight / 2,
    0
    );

    room.add(rightWall);
     
    return room;
}   