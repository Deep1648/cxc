"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const date_1 = require("../../utils/date");
const store_1 = require("../../services/store");
Page({
    data: {
        familyName: '',
        userName: '',
        userInitial: '',
        todayText: '',
        breakfast: null,
        lunch: [],
        dinner: [],
        pollCandidates: [],
        votedRecipeId: '',
        remainingShopping: 0,
        shoppingStale: false,
    },
    onShow() {
        this.loadData();
    },
    onPullDownRefresh() {
        this.loadData();
        wx.stopPullDownRefresh();
    },
    loadData() {
        const state = (0, store_1.getState)();
        if (!state.onboarded) {
            wx.reLaunch({ url: '/pages/onboarding/index' });
            return;
        }
        const todayIndex = (new Date().getDay() || 7) - 1;
        const day = state.weekMenu[todayIndex] || state.weekMenu[0];
        const resolveRecipe = (id) => state.recipes.find((recipe) => recipe.id === id);
        const makeDishes = (ids, mealLabel) => ids.map(resolveRecipe).filter(Boolean).map((recipe) => ({ ...recipe, mealLabel }));
        const breakfast = makeDishes(day.breakfast, '早')[0] || null;
        const lunch = makeDishes(day.lunch, '午');
        const dinner = makeDishes(day.dinner, '晚');
        this.setData({
            familyName: state.familyName,
            userName: state.userName,
            userInitial: state.userName.slice(0, 1),
            todayText: (0, date_1.formatToday)(),
            breakfast,
            lunch,
            dinner,
            pollCandidates: state.recipes.slice(0, 3),
            votedRecipeId: state.votedRecipeId,
            remainingShopping: state.shoppingItems.filter((item) => !item.checked).length,
            shoppingStale: (0, store_1.isShoppingListStale)(),
        });
    },
    openWeekMenu() {
        wx.switchTab({ url: '/pages/menu/index' });
    },
    openVote() {
        wx.navigateTo({ url: '/pages/vote/index' });
    },
    openShopping() {
        const state = (0, store_1.getState)();
        if (!state.shoppingItems.length)
            (0, store_1.generateShoppingList)();
        wx.switchTab({ url: '/pages/shopping/index' });
    },
});
