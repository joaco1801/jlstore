import {Config} from '@remotion/cli/config';
import fs from 'node:fs';
// Usa el Chromium headless preinstalado del entorno
const b = '/opt/pw-browsers';
const d = fs.existsSync(b) ? fs.readdirSync(b).find((x) => /^chromium_headless_shell-\d+$/.test(x)) : undefined;
if (d) Config.setBrowserExecutable(`${b}/${d}/chrome-headless-shell-linux64/chrome-headless-shell`);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
