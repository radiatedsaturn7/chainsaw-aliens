export function sculptWatcherHousing({sweep,section:S,detail}){
 // The first and last rings close the large open chassis ends. Keep the
 // existing perimeter and hub pivot so leg attachment positions stay fixed.
 const lower=[[[0,.42,0],[.001,.001]],[[0,.42,0],[.22,.25]],[[0,.48,0],[.39,.34]],[[0,.63,0],[.40,.35]]];
 const lid=[[[0,.63,0],[.001,.001]],[[0,.63,0],[.40,.35]],[[0,.73,0],[.32,.28]],[[0,.78,0],[.18,.20]],[[0,.80,0],[.16,.18]],[[0,.80,0],[.001,.001]]];
 const vertical=(material,rings,bone)=>sweep(material,rings.map(([p,r])=>({...S(p,r,.45),tangent:[0,1,0]})),bone,'core',detail*2);
 vertical('paint',lower,'hub');vertical('paint',lid,'coreHatch');
 // Power assembly remains inside the closed lid, becoming visible when its
 // failed locomotion interlock releases the cover. Existing core damage dims it.
 vertical('steel',[[[0,.49,0],[.001,.001]],[[0,.50,0],[.14,.14]],[[0,.65,0],[.14,.14]],[[0,.65,0],[.001,.001]]],'hub');
 vertical('optic',[[[0,.65,0],[.001,.001]],[[0,.655,0],[.105,.105]],[[0,.70,0],[.09,.09]],[[0,.70,0],[.001,.001]]],'hub');
 // Recessed rear service grille: one perimeter rather than five solid blocks.
 const rear=(material,rings,segments=detail)=>sweep(material,rings.map(s=>({...s,tangent:[0,0,-1]})),'hub','core',segments);
 rear('steel',[[ -.340,.001,.001],[-.350,.17,.065],[-.368,.17,.065],[-.372,.145,.045],[-.355,.145,.045]].map(([z,w,h])=>S([0,.60,z],[w,h],.35)),detail+4);
 rear('rubber',[S([0,.60,-.354],[.001,.001],.35),S([0,.60,-.358],[.145,.045],.35),S([0,.60,-.359],[.001,.001],.35)],detail);
 for(const y of [.575,.600,.625])rear('steel',[S([0,y,-.360],[.001,.001],.3),S([0,y,-.372],[.14,.005],.3),S([0,y,-.375],[.001,.001],.3)],8);
}
