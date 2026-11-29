import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  },
  // The dashboard will live at https://<studioHost>.sanity.studio
  // Change this if the name is taken when you run `npm run deploy`.
  studioHost: 'garthbetts',
})
