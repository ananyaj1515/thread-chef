import * as THREE from "three";

export function createCheckerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not find checker texture creator");
  }

  const lightTile = "#f7dfc2";
  const darkTile = "#ae8461";
  const tileSize = 64;

  context.fillStyle = lightTile;
  context.fillRect(0, 0, tileSize, tileSize);
  context.fillRect(
    tileSize,
    tileSize,
    tileSize,
    tileSize
  );

  context.fillStyle = darkTile;
  context.fillRect(
    tileSize,
    0,
    tileSize,
    tileSize
  );
  context.fillRect(
    0,
    tileSize,
    tileSize,
    tileSize
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;

  texture.repeat.set(6,4);

  texture.magFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}
