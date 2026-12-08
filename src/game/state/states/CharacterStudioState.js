import {archiveModel} from '../../../model3d/ModelArchive.js';
import {openProjectBrowser} from '../../../ui/ProjectBrowserModal.js';
import {saveProjectFileAndConfirm} from '../../../ui/projectFiles.js';
import {importGLTFFiles} from '../../../model3d/ModelGLTF.js';
import {modelAssets} from '../../../model3d/ModelAssets.js';
import {pixelArtTexture} from '../../../model3d/PixelTexture.js';

export default class CharacterStudioState {
  constructor(game){this.game=game;}
  enter(){
    const frame=document.createElement('iframe');this.frame=frame;
    frame.id='character-studio-frame';frame.title='Character Designer';
    frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:12000;background:#0b0b0b';
    frame.src=new URL('../../../ui/characterStudio/designer.html',import.meta.url).href;
    frame.onload=()=>{frame.contentWindow.characterHost={
      draft:this.game.characterStudioDraft||null,exit:()=>this.game.exitCharacterStudio(),
      open:async()=>{const p=await openProjectBrowser({mode:'open',fixedFolder:'models',title:'Open editable character',filterEntries:(_folder,entries)=>entries.filter(entry=>entry.editableCharacter)});if(!p)return null;const m=p.payload?.data||await modelAssets.prepare(p.name);if(!m.characterPreset)throw Error('This model has no Character Designer preset. Open it in the 3D Object Editor.');return structuredClone(m.characterPreset);},
      publish:async(preset,buffer,edit=false)=>{
        const model=await importGLTFFiles([new File([buffer],preset.name+'.glb')]);
        model.characterPreset=structuredClone(preset);
        const choice=await openProjectBrowser({mode:'saveAs',fixedFolder:'models',initialName:preset.name+' '+preset.outfit,title:'Save animated character model'});
        if(!choice)return null;
        await saveProjectFileAndConfirm('models',choice.name,await archiveModel(model));
        modelAssets.adopt(choice.name,model);
        if(edit){this.game.modelEditor.loadModel(model);this.game.modelEditor.currentModelName=choice.name;this.game.enterModelEditor();}
        return choice.name;
      },
      texture:async()=>{const picked=await openProjectBrowser({mode:'open',fixedFolder:'art',title:'Apply Pixel Editor artwork'});if(!picked)return null;return (await pixelArtTexture(picked.payload?.data)).url;}
    };this.game.characterStudioDraft=null;};
    document.body.append(frame);
  }
  exit(){if(!this.frame)return;try{const tool=this.frame.contentWindow.designer;tool?.dispose?.();}finally{this.frame.remove();this.frame=null;}}
  update(dt){this.game.updateActiveMusicPlayers(dt);this.game.input.flush();}
}
