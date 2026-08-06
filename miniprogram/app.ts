import { initializeCloudRuntime } from './config/runtime'
import { sessionModule } from './modules/session'

App({
  globalData: {
    startupError: '',
  },

  async onLaunch() {
    try {
      initializeCloudRuntime()
      await sessionModule.bootstrap()
    } catch (error) {
      const message = error instanceof Error ? error.message : '应用初始化失败'
      this.globalData.startupError = message
      console.error('[startup]', error)
    }
  },
})
