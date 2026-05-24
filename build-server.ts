import * as esbuild from 'esbuild';
import path from 'path';

async function build() {
  await esbuild.build({
    entryPoints: ['server.ts'],
    bundle: true,
    platform: 'node',
    format: 'cjs',
    outfile: 'dist-server/server.cjs',
    external: ['vite', 'path', 'url'], // vite is not needed in production server as dist is served statically
  });
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
