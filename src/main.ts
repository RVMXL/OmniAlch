import { SynthesisEngine } from './core/engine';
import { ProgressionManager } from './core/progression';
import { loadSave } from './core/storage';
import { App } from './ui/app';

async function boot(): Promise<void> {
  const engine = new SynthesisEngine();
  await engine.load();

  const save = loadSave();
  // base elements are known from the very start
  const baseIds = [...engine.allElements().values()].filter((e) => e.base).map((e) => e.id);
  for (const id of baseIds) {
    if (!save.discovered.includes(id)) save.discovered.push(id);
  }
  engine.registerPersonal(save.personal);

  const prog = new ProgressionManager(save);
  const app = new App(engine, prog);
  app.init();
}

void boot();
