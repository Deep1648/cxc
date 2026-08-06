"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const session_1 = require("../../modules/session");
const app_error_1 = require("../../utils/app-error");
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
            const session = await session_1.sessionModule.bootstrap();
            if (session.onboarded) {
                wx.switchTab({ url: '/pages/home/index' });
                return;
            }
            this.setData({ userName: session.userName || this.data.userName });
        }
        catch (error) {
            const appError = (0, app_error_1.toAppError)(error);
            wx.showToast({ title: appError.message, icon: 'none' });
        }
    },
    setMode(event) {
        this.setData({ mode: event.currentTarget.dataset.mode });
    },
    onFamilyName(event) {
        this.setData({ familyName: event.detail.value });
    },
    onUserName(event) {
        this.setData({ userName: event.detail.value });
    },
    onInviteCode(event) {
        this.setData({ inviteCode: event.detail.value });
    },
    async continue() {
        if (this.data.submitting)
            return;
        this.setData({ submitting: true });
        try {
            await session_1.sessionModule.completeOnboarding({
                mode: this.data.mode,
                userName: this.data.userName,
                familyName: this.data.familyName,
                inviteCode: this.data.inviteCode,
            });
            wx.switchTab({ url: '/pages/home/index' });
        }
        catch (error) {
            const appError = (0, app_error_1.toAppError)(error);
            wx.showToast({ title: appError.message, icon: 'none' });
        }
        finally {
            this.setData({ submitting: false });
        }
    },
});
