import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: { projectId: 'jvasg05h', dataset: 'production' },
  deployment: { appId: 'p2s6dev78bhhgsnac1pzxztq', autoUpdates: true },
});
