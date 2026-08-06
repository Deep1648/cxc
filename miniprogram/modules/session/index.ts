import { runtimeConfig } from '../../config/runtime'
import { createWxCloudClient } from '../../repositories/cloud-client'
import { CloudSessionAdapter } from './cloud-session-adapter'
import { SessionModule } from './interface'
import { LocalSessionAdapter } from './local-session-adapter'

function createSessionModule(): SessionModule {
  if (runtimeConfig.repositoryMode === 'cloud') {
    return new CloudSessionAdapter(createWxCloudClient())
  }
  return new LocalSessionAdapter()
}

export const sessionModule = createSessionModule()
export * from './interface'
