import {FROZEN_CORE_SCENERY} from './FrozenCoreCampaign.js';
import {LAB_SCENERY,labSceneryModel} from './LabSceneryModels.js';
import {ENVIRONMENT_SCENERY,environmentSceneryModel} from './EnvironmentSceneryModels.js';
export const SCENERY_MODEL_NAMES=[...Object.values(LAB_SCENERY),...Object.values(ENVIRONMENT_SCENERY)];
export const EDITOR_SCENERY_MODEL_NAMES=[...SCENERY_MODEL_NAMES,...Object.values(FROZEN_CORE_SCENERY)];
export function builtinSceneryModel(ref){return labSceneryModel(ref)||environmentSceneryModel(ref);}
