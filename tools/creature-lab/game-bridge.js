// Loaded inside the game's iframe so native asset caches belong to that renderer.
import {prepareNativeCharacter} from '/src/characters/NativeGameplayCharacters.js';
window.__creatureLabAssetsReady=prepareNativeCharacter('Rob Lab Coat');
