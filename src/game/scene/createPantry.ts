import * as THREE from "three";
import { RoundedBoxGeometry } from
  "three/addons/geometries/RoundedBoxGeometry.js";
import { createIngredient } from "./createIngredient";

export type PantryIngredient = {
  id: string;
  modelPath: string;
  height?: number;
};

export function createPantry(ingredients: PantryIngredient[] = []): THREE.Group {
  const pantry = new THREE.Group();
  pantry.name = "pantry";

  // Overall dimensions
  const width = 4;
  const height = 2.8;
  const depth = 0.85;

  // Component dimensions
  const frameThickness = 0.2;
  const shelfThickness = 0.14;
  const backThickness = 0.1;

  // Rounded corner settings
  const segments = 4;
  const radius = 0.08;

  // Shelf positions
  const shelfLevels = [0.95, 1.75];

  const frameMaterial = new THREE.MeshStandardMaterial({
    color: "#9d542f",
    roughness: 0.78,
  });

  const shelfMaterial = new THREE.MeshStandardMaterial({
    color: "#bd7040",
    roughness: 0.76,
  });

  function createPart(
    partWidth: number,
    partHeight: number,
    partDepth: number,
    material: THREE.Material
  ): THREE.Mesh {
    const geometry = new RoundedBoxGeometry(
      partWidth,
      partHeight,
      partDepth,
      segments,
      radius
    );

    const part = new THREE.Mesh(
      geometry,
      material
    );

    part.castShadow = true;
    part.receiveShadow = true;

    return part;
  }

  // Left frame
  const leftSide = createPart(
    frameThickness,
    height,
    depth,
    frameMaterial
  );

  leftSide.position.set(
    -width / 2 + frameThickness / 2,
    height / 2,
    0
  );

  // Right frame
  const rightSide = createPart(
    frameThickness,
    height,
    depth,
    frameMaterial
  );

  rightSide.position.set(
    width / 2 - frameThickness / 2,
    height / 2,
    0
  );

  // Top board
  const top = createPart(
    width,
    frameThickness,
    depth,
    frameMaterial
  );

  top.position.set(
    0,
    height - frameThickness / 2,
    0
  );

  // Bottom board
  const bottom = createPart(
    width,
    frameThickness,
    depth,
    frameMaterial
  );

  bottom.position.set(
    0,
    frameThickness / 2,
    0
  );

  // Back panel
  const back = createPart(
    width - frameThickness * 2,
    height - frameThickness * 2,
    backThickness,
    frameMaterial
  );

  back.position.set(
    0,
    height / 2,
    -depth / 2 + backThickness / 2
  );

  // Shelves
  const shelfWidth = width - frameThickness * 2;
  const shelfDepth = depth - backThickness;

  for (const shelfLevel of shelfLevels) {
    const shelf = createPart(
      shelfWidth,
      shelfThickness,
      shelfDepth,
      shelfMaterial
    );

    shelf.position.set(
      0,
      shelfLevel,
      backThickness / 2
    );

    pantry.add(shelf);
  }

  pantry.add(leftSide);
  pantry.add(rightSide);
  pantry.add(top);
  pantry.add(bottom);
  pantry.add(back);

  // Fill each pantry level from left to right.
  const ingredientShelfLevels = [
    frameThickness,
    ...shelfLevels.map(
      (shelfLevel) => shelfLevel + shelfThickness / 2
    ),
  ];

  const ingredientsPerShelf = 3;
  const ingredientSpacing = 1.1;

  ingredients.forEach((ingredientData, index) => {
    const shelfIndex = Math.floor(index / ingredientsPerShelf);

    if (shelfIndex >= ingredientShelfLevels.length) {
      console.warn(
        `There is no pantry space for ${ingredientData.modelPath}`
      );
      return;
    }

    const firstIndexOnShelf = shelfIndex * ingredientsPerShelf;
    const indexOnShelf = index - firstIndexOnShelf;
    const itemsOnShelf = Math.min(
      ingredientsPerShelf,
      ingredients.length - firstIndexOnShelf
    );

    const ingredient = createIngredient(
      ingredientData.modelPath,
      ingredientData.height ?? 0.45
    );

    ingredient.name = `resource:${ingredientData.id}`;

    ingredient.position.set(
      (indexOnShelf - (itemsOnShelf - 1) / 2) * ingredientSpacing,
      ingredientShelfLevels[shelfIndex],
      0.15
    );

    pantry.add(ingredient);
  });

  return pantry;
}
