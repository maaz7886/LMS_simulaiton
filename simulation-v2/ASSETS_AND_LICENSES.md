# 3D Assets, Procedural Generators & Audio Attribution

All assets in `/simulation-v2/` are 100% original procedural PBR models, CanvasTexture maps, and synthesized Web Audio soundscapes created for this simulation, requiring zero paid subscriptions or external runtime network fetches.

| Category | Asset / Module | Method | License |
|---|---|---|---|
| **Flooring & Surfaces** | Light Oak Hardwood Planks (Albedo + Roughness + Bump), Fabric Rugs, Skyscraper Facades | Procedural `THREE.CanvasTexture` (`src/environment/officeTextures.ts`) | CC0 / Original |
| **Architecture & Furniture** | Bevelled Executive Desks, 6-Chair Conference Table, Ergonomic Chairs, Coffee Lounge Sofas, Glass Mullion Partitions, Whiteboards, Bookshelves | Procedural Three.js `ExtrudeGeometry`, `LatheGeometry`, `TubeGeometry` (`src/environment/IsometricOffice.tsx`, `src/furniture/OfficeFurniture.tsx`) | CC0 / Original |
| **Characters** | 8 Distinct Stylised Humans (Learner + 7 Employees) with custom hairstyles, facial features, accessories | Procedural Multi-Part Rigged Meshes (`src/characters/OfficeCharacters.tsx`) | CC0 / Original |
| **Audio** | Optional Workplace Ambience, Keyboard Typing, Footsteps, Coffee Machine, Notifications | Synthesized Web Audio API (`src/audio/officeAudio.ts`) | CC0 / Original |
