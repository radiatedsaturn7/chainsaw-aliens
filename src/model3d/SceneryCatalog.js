import {LAB_SCENERY,labSceneryModel} from './LabSceneryModels.js';
import {ENVIRONMENT_SCENERY,environmentSceneryModel} from './EnvironmentSceneryModels.js';
export const SCENERY_MODEL_NAMES=[...Object.values(LAB_SCENERY),...Object.values(ENVIRONMENT_SCENERY)];
export function builtinSceneryModel(ref){return labSceneryModel(ref)||environmentSceneryModel(ref);}
