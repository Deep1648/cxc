"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const store_1 = require("../../services/store");
const date_1 = require("../../utils/date");
Page({
    data: {
        days: [],
        selectedIndex: 0,
        selectedDate: '',
        meals: [],
        recipes: [],
        pickerVisible: false,
        pickerMeal: 'dinner',
        pickerMealLabel: '晚餐',
        weekNumber: (0, date_1.getWeekNumber)(),
        repeatName: '',
        repeatCount: 0,
    },
    onShow() {
        const todayIndex = (new Date().getDay() || 7) - 1;
        this.setData({ selectedIndex: todayIndex });
        this.loadData(todayIndex);
    },
    loadData(selectedIndex) {
        const currentIndex = selectedIndex ?? this.data.selectedIndex;
        const state = (0, store_1.getState)();
        const day = state.weekMenu[currentIndex];
        const resolve = (ids) => ids.map((id) => state.recipes.find((recipe) => recipe.id === id)).filter(Boolean);
        const meals = [
            { key: 'breakfast', label: '早餐', hint: '轻一点，慢慢醒', items: resolve(day.breakfast) },
            { key: 'lunch', label: '午餐', hint: '吃饱才有力气', items: resolve(day.lunch) },
            { key: 'dinner', label: '晚餐', hint: '全家坐下来吃', items: resolve(day.dinner) },
        ];
        const recipeCounts = new Map();
        state.weekMenu.forEach((menuDay) => {
            ;
            ['breakfast', 'lunch', 'dinner'].forEach((mealType) => {
                menuDay[mealType].forEach((id) => recipeCounts.set(id, (recipeCounts.get(id) || 0) + 1));
            });
        });
        const repeated = Array.from(recipeCounts.entries()).sort((a, b) => b[1] - a[1]).find((entry) => entry[1] > 1);
        const repeatedRecipe = repeated ? state.recipes.find((recipe) => recipe.id === repeated[0]) : undefined;
        this.setData({
            days: state.weekMenu,
            selectedDate: day.dateLabel,
            meals,
            recipes: state.recipes,
            repeatName: repeatedRecipe?.name || '',
            repeatCount: repeated?.[1] || 0,
        });
    },
    selectDay(event) {
        const selectedIndex = Number(event.currentTarget.dataset.index);
        this.setData({ selectedIndex });
        this.loadData(selectedIndex);
    },
    openPicker(event) {
        const meal = event.currentTarget.dataset.meal;
        const mealView = this.data.meals.find((item) => item.key === meal);
        this.setData({
            pickerVisible: true,
            pickerMeal: meal,
            pickerMealLabel: mealView?.label || '菜单',
        });
    },
    closePicker() {
        this.setData({ pickerVisible: false });
    },
    chooseRecipe(event) {
        const recipeId = event.currentTarget.dataset.id;
        const selectedMeal = this.data.meals.find((item) => item.key === this.data.pickerMeal);
        if (selectedMeal?.items.some((item) => item.id === recipeId)) {
            wx.showToast({ title: '这一餐已经有这道菜了', icon: 'none' });
            return;
        }
        (0, store_1.addRecipeToMenu)(this.data.selectedIndex, this.data.pickerMeal, recipeId);
        this.setData({ pickerVisible: false });
        this.loadData();
        wx.showToast({ title: '已放上餐桌', icon: 'success' });
    },
    removeRecipe(event) {
        const { id, meal } = event.currentTarget.dataset;
        const recipe = this.data.recipes.find((item) => item.id === id);
        wx.showModal({
            title: `移除“${recipe?.name || '这道菜'}”？`,
            content: '只会从这一餐移除，菜谱仍会留在家庭菜谱簿里。',
            confirmText: '移除',
            success: (result) => {
                if (!result.confirm)
                    return;
                (0, store_1.removeRecipeFromMenu)(this.data.selectedIndex, meal, id);
                this.loadData();
            },
        });
    },
});
