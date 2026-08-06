import { sessionModule } from '../../modules/session'
import { toAppError } from '../../utils/app-error'

Page({
  data: {
    mode: 'create',
    familyName: '林家小饭桌',
    userName: '小满',
    inviteCode: '',
    submitting: false,
  },

  async onLoad() {
    try {
      const session = await sessionModule.bootstrap()
      if (session.onboarded) {
        wx.switchTab({ url: '/pages/home/index' })
        return
      }
      this.setData({ userName: session.userName || this.data.userName })
    } catch (error) {
      const appError = toAppError(error)
      wx.showToast({ title: appError.message, icon: 'none' })
    }
  },

  setMode(event: any) {
    this.setData({ mode: event.currentTarget.dataset.mode })
  },

  onFamilyName(event: any) {
    this.setData({ familyName: event.detail.value })
  },

  onUserName(event: any) {
    this.setData({ userName: event.detail.value })
  },

  onInviteCode(event: any) {
    this.setData({ inviteCode: event.detail.value })
  },

  async continue() {
    if (this.data.submitting) return
    this.setData({ submitting: true })
    try {
      await sessionModule.completeOnboarding({
        mode: this.data.mode,
        userName: this.data.userName,
        familyName: this.data.familyName,
        inviteCode: this.data.inviteCode,
      })
      wx.switchTab({ url: '/pages/home/index' })
    } catch (error) {
      const appError = toAppError(error)
      wx.showToast({ title: appError.message, icon: 'none' })
    } finally {
      this.setData({ submitting: false })
    }
  },
})
