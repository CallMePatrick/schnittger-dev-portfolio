import * as THREE from "three";
import { FluidSimulation } from "./FluidSimulation";

const config = {
  simResolution: 256,
  dyeResolution: 1024,
  curlStrength: 25,
  pressureIterations: 10,
  velocityDissipation: 0.1,
  dyeDissipation: 0.98,
  splatRadius: 0.275,
  forceStrength: 7.5,
  pressureDecay: 0.75,
  threshold: 1.0,
  edgeSoftness: 0.0,
  inkColor: new THREE.Color(1, 1, 1)
};

export function startFluidSimulation(canvas) {
  if (!canvas) {
    return null;
  }

  return new FluidSimulation(canvas, config);
}