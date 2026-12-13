// Backup: your targets as a small file you can save and restore.

import * as E from '../engine/index.js';
import { S, save } from './store.js';
import { toast } from './toast.js';

export function exportData() {
  const text = JSON.stringify({ app: 'calidad', version: E.VERSION, settings: S.settings }, null, 2);
  const name = `calidad-${new Date().toISOString().slice(0, 10)}.json`;
  // Downloads are unreliable in an iPhone home-screen app; the share sheet
  // lets you save to Files instead.
  const touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.canShare && typeof File === 'function') {
    const file = new File([text], name, { type: 'application/json' });
    if (navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: 'Calidad backup' }).catch((e) => {
        if (e && e.name !== 'AbortError') download(text, name);
      });
      return;
    }
  }
  download(text, name);
}

function download(text, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Pick a backup file; done(true) once it's restored. */
export function importData(done) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json,.json';
  input.hidden = true;
  document.body.appendChild(input);
  input.onchange = () => {
    const file = input.files[0];
    input.remove();
    if (!file) return;
    file.text().then((text) => {
      const raw = JSON.parse(text);
      if (!raw || raw.app !== 'calidad' || !raw.settings) throw new Error('not a backup');
      if (!confirm('Replace your targets with the ones in this backup?')) return;
      S.settings = E.normalizeSettings(raw.settings);
      save();
      toast('Backup restored');
      done(true);
    }).catch(() => toast('That file isn’t a Calidad backup'));
  };
  input.click();
}
