import { loadProjectFile } from '../ui/projectFiles.js';

const ART_FRAME_CACHE = new Map();
const MAX_ART_FRAME_CACHE_ENTRIES = 64;

function rememberArtFrames(cacheKey, frames) {
  ART_FRAME_CACHE.set(cacheKey, frames);
  while (ART_FRAME_CACHE.size > MAX_ART_FRAME_CACHE_ENTRIES) {
    ART_FRAME_CACHE.delete(ART_FRAME_CACHE.keys().next().value);
  }
  return frames;
}

function applyUprightTrajectoryTransform(ctx, angle = 0) {
  if (Math.cos(angle) < 0) {
    ctx.rotate(angle + Math.PI);
    ctx.scale(-1, 1);
    return;
  }
  ctx.rotate(angle);
}

export default class Projectile {
  constructor(x, y, vx, vy, damage = 1, options = {}) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.damage = damage;
    this.electric = options.electric === true;
    this.creatureScrap = options.creatureScrap === true;
    this.gravity = this.creatureScrap ? Number(options.gravity) || 0 : 0;
    this.life = this.creatureScrap ? Math.max(.1, Number(options.life) || 1.8) : 3;
    this.radius = this.creatureScrap ? Math.max(2, Math.min(10, Number(options.radius) || 6)) : 4;
    this.dead = false;
    this.artRef = String(options?.artRef || '');
    this.frames = Array.isArray(options?.frames) ? options.frames : null;
    this.frameDuration = Math.max(16, Number(options?.frameDurationMs || 120));
    this.time = 0;
    if ((!this.frames || !this.frames.length) && this.artRef) {
      this.frames = this.buildFramesFromArtRef(this.artRef);
    }
  }

  buildFramesFromArtRef(artRef) {
    if (typeof document === 'undefined') return null;
    const ref = String(artRef || '').trim();
    if (!ref) return null;
    const doc = loadProjectFile('art', ref);
    const frames = Array.isArray(doc?.data?.frames) ? doc.data.frames : [];
    if (!frames.length) return null;
    const width = Math.max(1, Number(doc?.data?.width || doc?.data?.size || 16));
    const height = Math.max(1, Number(doc?.data?.height || doc?.data?.size || width));
    const cacheKey = `${ref}:${Number(doc?.savedAt || doc?.data?.updatedAt || 0)}:${width}x${height}:${frames.length}`;
    if (ART_FRAME_CACHE.has(cacheKey)) return ART_FRAME_CACHE.get(cacheKey);
    const converted = [];
    for (const frame of frames) {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      const imageData = ctx.createImageData(width, height);
      for (let i = 0; i < width * height; i += 1) {
        const color = frame?.[i];
        const base = i * 4;
        if (typeof color !== 'string' || !/^#?[0-9a-fA-F]{6}$/.test(color)) {
          imageData.data[base + 3] = 0;
          continue;
        }
        const hex = color.startsWith('#') ? color.slice(1) : color;
        imageData.data[base] = parseInt(hex.slice(0, 2), 16);
        imageData.data[base + 1] = parseInt(hex.slice(2, 4), 16);
        imageData.data[base + 2] = parseInt(hex.slice(4, 6), 16);
        imageData.data[base + 3] = 255;
      }
      ctx.putImageData(imageData, 0, 0);
      converted.push(canvas);
    }
    return rememberArtFrames(cacheKey, converted.length ? converted : null);
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt + .5 * this.gravity * dt * dt;
    this.vy += this.gravity * dt;
    this.life -= dt;
    this.time += dt;
    if (this.life <= 0) this.dead = true;
  }

  draw(ctx) {
    if(this.creatureScrap){
      ctx.save();ctx.translate(this.x,this.y);ctx.rotate(this.time*9*Math.sign(this.vx));
      const r=this.radius;ctx.fillStyle='#5e696c';ctx.strokeStyle='#c7bca3';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(-r,-r*.6);ctx.lineTo(r*.4,-r);ctx.lineTo(r,r*.5);ctx.lineTo(-r*.5,r);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.strokeStyle='#252c30';ctx.beginPath();ctx.moveTo(-r*.5,0);ctx.lineTo(r*.5,r*.2);ctx.stroke();ctx.restore();return;
    }
    if(this.electric){
      ctx.save();ctx.translate(this.x,this.y);ctx.strokeStyle='#d9fbff';ctx.lineWidth=2;ctx.lineJoin='round';ctx.shadowColor='#4acbff';ctx.shadowBlur=10;
      const flicker=Math.sin(this.time*70)*2;
      ctx.beginPath();ctx.moveTo(2,-9);ctx.lineTo(-4+flicker,-1);ctx.lineTo(4,1);ctx.lineTo(-2,9);ctx.stroke();
      ctx.restore();return;
    }
    if (this.frames?.length) {
      const frameIndex = Math.floor((this.time * 1000) / this.frameDuration) % this.frames.length;
      const frame = this.frames[frameIndex];
      ctx.save();
      ctx.translate(this.x, this.y);
      applyUprightTrajectoryTransform(ctx, Math.atan2(this.vy, this.vx));
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(frame, -frame.width / 2, -frame.height / 2);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
