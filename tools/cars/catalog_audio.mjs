// Approximate synthesized sound families, not recordings of the reference cars.
const groups={
 'race-twin':['camomile-1988','eyebright-2015','mugwort-1976','santolina-1967','raggedrobin-1961','flax-1965'],
 'race-triple':['comfrey-1991','alyssum-2009'],
 'race-inline-five':['teasel-2006','linum-1983','luzula-1985'],
 'race-inline-six':['tamarisk-2024','harebell-1970','hempnettle-1955','coltsfoot-1954','blackthorn-1986','dittany-1967','satureja-2007'],
 'race-flat-six':['campion-1992','sneezewort-1965','linaria-2021'],
 'race-v6':['anemone-1986','angelica-1999','chervil-1973','lungwort-2005','saxifrage-2005','woad-2010','cudweed-2000','mullein-1999'],
 'race-v8':['lobelia-2005','goldenrod-1996','osier-2005','toadflax-1999','bryony-1963','sweetbriar-1966','feverfew-2005','pellitory-2006','ragwort-1970'],
 'race-v10':['mignonette-2011'],'race-v12':['cleavers-1997'],
 'race-diesel-four':['gorse-2015','restharrow-2013','salsify-1975'],
 'race-diesel-five':['twayblade-1984'],
 'race-diesel-three':['tormentil-2000'],'race-diesel-six':['balm-2006','masterwort-2008'],
 'brz-flat-four-manual':['calamint-2003','vetch-1978'],'wrx-flat-four-manual':['knapweed-1995']
};
export function catalogAudio(car){
 const electric=car.tuning?.powertrainType==='electric';
 const profile=electric?null:Object.entries(groups).find(([,ids])=>ids.includes(car.id))?.[0]||'race-inline-four';
 return {profile,turboEnabled:!electric&&/turbo/i.test(String(car.tuning?.aspiration)),backfireEnabled:!electric&&!profile.includes('diesel')};
}
