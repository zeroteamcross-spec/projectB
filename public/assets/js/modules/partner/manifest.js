import { partnerRoutes } from "./routes.js";

/** Mitra Carlynk: orang luar yang menjual langganan Carlynk (bukan Marketing). */
export const partnerManifest = {
  name: "partner",
  roles: ["public", "partner"],
  stateNamespace: "modules.partner",
  initialState: {},
  routes: partnerRoutes,
  pages: {},
};
