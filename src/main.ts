import { SynthesisEngine } from './core/engine';
import { ProgressionManager } from './core/progression';
import { loadSave } from './core/storage';
import { App } from './ui/app';

async function boot(): Promise<void> {
  const engine = new SynthesisEngine();
  await engine.load();

  const save = loadSave();
  engine.registerPersonal(save.personal);

  const prog = new ProgressionManager(save);
  const app = new App(engine, prog);
  app.init();
}

void boot();
