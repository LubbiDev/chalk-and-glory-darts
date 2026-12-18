// The player picks the closest approximation by sight. A reference image
// never enters this model, the journal, the export or a shared URL.
export const skinKeys=['one','two','three','four','five'];
export const gripPositions=['front','centre','rear'];
export const contacts=[2,3,4];
// Repeating a setup is a coaching cue. Neither the pose nor the number of
// finger contacts multiplies accuracy or changes the scoring geometry.
export const stances=['side','angled','square'];
export const readStance=value=>stances.includes(value)?value:'angled';
export const stanceName=value=>['Side-on','Angled','Square'][stances.indexOf(readStance(value))];

export function readHold(value){
  return {
    fingers:contacts.includes(value?.fingers)?value.fingers:3,
    position:gripPositions.includes(value?.position)?value.position:'centre'
  };
}

export function gripChoice(record){
  return {...readHold(record?.hold),side:record?.leftHanded===true?-1:1,
    tone:skinKeys.includes(record?.grip)?record.grip:'two'};
}

export function holdSettings(draft){
  return {leftHanded:draft?.side===-1,grip:skinKeys.includes(draft?.tone)?draft.tone:'two',
    hold:readHold(draft)};
}
