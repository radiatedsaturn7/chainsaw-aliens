import {CharacterProject} from '../../../characters/CharacterProject.js';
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
    const project=new CharacterProject({
      chooseName:async preset=>(await openProjectBrowser({mode:'saveAs',fixedFolder:'models',initialName:preset.name+' '+preset.outfit,title:'Save character'}))?.name,
      build:(preset,buffer)=>importGLTFFiles([new File([buffer],preset.name+'.glb')]),
      save:async(name,model)=>saveProjectFileAndConfirm('models',name,await archiveModel(model)),
      adopt:(name,model)=>modelAssets.adopt(name,model)
    });
    frame.onload=()=>{frame.contentWindow.characterHost={
      draft:this.game.characterStudioDraft||null,exit:()=>this.game.exitCharacterStudio(),
      open:async()=>{const p=await openProjectBrowser({mode:'open',fixedFolder:'models',title:'Open editable character',filterEntries:(_folder,entries)=>entries.filter(entry=>entry.editableCharacter)});if(!p)return null;const m=p.payload?.data||await modelAssets.prepare(p.name);if(!m.characterPreset)throw Error('This model has no Character Designer preset. Open it in the 3D Object Editor.');project.opened(p.name,m.characterPreset);return structuredClone(m.characterPreset);},
      publish:async(preset,buffer,edit=false,saveAs=false)=>{
        const result=await project.publish(preset,buffer,{saveAs});if(!result)return null;
        if(edit){this.game.modelEditor.loadModel(result.model);this.game.modelEditor.currentModelName=result.name;this.game.enterModelEditor();}
        return result.name;
      },
      texture:async()=>{const picked=await openProjectBrowser({mode:'open',fixedFolder:'art',title:'Apply Pixel Editor artwork'});if(!picked)return null;return (await pixelArtTexture(picked.payload?.data)).url;}
    };this.game.characterStudioDraft=null;};
    document.body.append(frame);
  }
  exit(){if(!this.frame)return;try{const tool=this.frame.contentWindow.designer;tool?.dispose?.();}finally{this.frame.remove();this.frame=null;}}
  update(dt){this.game.updateActiveMusicPlayers(dt);this.game.input.flush();}
}
