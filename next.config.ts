import type { NextConfig } from 'next';

const config: NextConfig = {
  // The whole site becomes plain files in out/, so any host can serve it and no server has to be awake.
  output: 'export',
};

export default config;
