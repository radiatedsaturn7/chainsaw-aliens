// Jaw rest calibration is a pose, independent of anatomical sculpt fields.
export function validateFacialPose(settings={}) {
 const angle=settings.neutralJaw??0;
 if(!Number.isFinite(angle)||Math.abs(angle)>.15)throw Error('Neutral jaw angle must be within ±0.15 radians');
 return {neutralJaw:angle};
}
export function applyFacialPose(character,settings={},expression={}) {
 const rest=validateFacialPose(settings),opening=expression.jawOpen??0;
 if(!Number.isFinite(opening)||opening<0||opening>.6)throw Error('Jaw opening must be within 0–0.6 radians');
 if(character.byName.jaw)character.byName.jaw.rotation.x=rest.neutralJaw+opening;
}
