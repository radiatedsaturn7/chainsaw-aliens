// Schedule a bounded look-ahead instead of connecting every future voice for
// the whole song. Keep one context so reverb and other effect tails are continuous.
export async function renderOfflineMidi(ctx, events, schedule, onProgress = () => {}) {
  const duration = ctx.length / ctx.sampleRate;
  const quantum = 128 / ctx.sampleRate;
  const windowSeconds = Math.max(quantum, Math.floor(5 / quantum) * quantum);
  const sorted = [...events].sort((a, b) => a.startSec - b.startSec);
  let index = 0;
  let voices = [];
  const fill = (until) => {
    while (index < sorted.length && sorted[index].startSec < until) {
      const voice = schedule(sorted[index++]);
      if (voice?.dispose) voices.push(voice);
    }
  };
  const release = (time) => {
    voices = voices.filter(voice => {
      if (voice.endTime > time) return true;
      voice.dispose();
      return false;
    });
  };
  if (typeof ctx.suspend !== 'function' || typeof ctx.resume !== 'function') {
    fill(Infinity);
    try { return await ctx.startRendering(); }
    finally { release(Infinity); }
  }
  let next = windowSeconds;
  const suspendNext = () => next + quantum < duration ? ctx.suspend(next) : null;
  // Include a quantum of look-ahead on both old and new suspend rounding rules.
  fill(next + quantum);
  let suspended = suspendNext();
  const rendered = ctx.startRendering();
  // Attach a rejection handler immediately, even while waiting at a checkpoint.
  const completed = rendered.then(buffer => ({ buffer }), error => ({ error }));
  try {
    while (suspended) {
      const outcome = await Promise.race([suspended.then(() => null), completed]);
      if (outcome?.error) throw outcome.error;
      if (outcome) return outcome.buffer;
      release(ctx.currentTime);
      onProgress(Math.min(1, ctx.currentTime / duration));
      next += windowSeconds;
      fill(next + quantum);
      suspended = suspendNext();
      await ctx.resume();
    }
    const result = await rendered;
    onProgress(1);
    return result;
  } finally {
    release(Infinity);
  }
}
