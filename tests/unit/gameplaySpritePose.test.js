import test from 'node:test';
import assert from 'node:assert/strict';
import {canonicalSpriteMotion,forwardTravelRunSpeed} from '../../src/characters/GameplaySpritePose.js';

test('mirrored sprite locomotion retains the same travel distance as native world poses',()=>{
  for(const speed of [1,68,175,251,520])for(const facing of [-1,1]){
    for(const height of [40,82,142]){
      const entity={facing,velocityX:speed*facing,velocityY:-12,animationState:'run'};
      const sprite=canonicalSpriteMotion(entity);
      const expected=speed*1.8/height;
      assert.equal(forwardTravelRunSpeed(entity.velocityX,entity.facing,1.8,height),expected);
      assert.equal(forwardTravelRunSpeed(sprite.velocityX,sprite.facing,1.8,height),expected);
      assert.equal(sprite.velocityY,entity.velocityY);
      assert.equal(entity.velocityX,speed*facing);
      // Regression: the old sprite overwrote facing but not velocity, so
      // for the entire leftward run it selected the generic fixed stride.
      if(facing<0)assert.equal(forwardTravelRunSpeed(entity.velocityX,1,1.8,height),0);
    }
  }
});
test('mirroring does not incorrectly turn a backward move into a forward stride',()=>{
  for(const facing of [-1,1]){
    const backward=canonicalSpriteMotion({facing,velocityX:-80*facing,animationState:'crouch'});
    assert.equal(backward.velocityX,-80);
    assert.equal(forwardTravelRunSpeed(backward.velocityX,backward.facing,1.8,82),0);
    assert.equal(forwardTravelRunSpeed(0,1,1.8,82),0);
  }
  assert.equal(canonicalSpriteMotion({facing:-1}).velocityX,undefined);
});
