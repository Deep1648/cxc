"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const store_1 = require("../../services/store");
function serializeIngredients(recipe) {
    return recipe.ingredients.map((item) => `${item.name} ${item.amount}${item.unit}`).join('\n');
}
function parseIngredient(line) {
    const normalized = line.trim();
    const matched = normalized.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s*([^\d\s]+)$/);
    if (!matched)
        return { name: normalized, amount: 1, unit: '份' };
    return { name: matched[1].trim(), amount: Number(matched[2]), unit: matched[3].trim() };
}
Page({
    data: {
        recipeId: '',
        isEditing: false,
        heading: '今天添什么菜？',
        submitText: '收进家庭菜谱簿',
        name: '',
        category: '家常菜',
        duration: '20',
        difficulty: '简单',
        note: '',
        ingredientsText: '',
        categories: ['家常菜', '快手菜', '拿手菜', '素菜', '早餐'],
        difficulties: ['简单', '适中', '费点功夫'],
        categoryIndex: 0,
    },
    onLoad(options) {
        if (!options.id)
            return;
        const recipe = (0, store_1.findRecipe)(options.id);
        if (!recipe) {
            wx.showToast({ title: '这道菜找不到了', icon: 'none' });
            setTimeout(() => wx.navigateBack(), 400);
            return;
        }
        const categoryIndex = Math.max(0, this.data.categories.indexOf(recipe.category));
        this.setData({
            recipeId: recipe.id,
            isEditing: true,
            heading: '把这道菜记得更清楚',
            submitText: '保存这次修改',
            name: recipe.name,
            category: recipe.category,
            categoryIndex,
            duration: String(recipe.duration),
            difficulty: recipe.difficulty,
            note: recipe.note,
            ingredientsText: serializeIngredients(recipe),
        });
        wx.setNavigationBarTitle({ title: '编辑菜谱' });
    },
    onName(event) { this.setData({ name: event.detail.value }); },
    onDuration(event) { this.setData({ duration: event.detail.value }); },
    onNote(event) { this.setData({ note: event.detail.value }); },
    onIngredients(event) { this.setData({ ingredientsText: event.detail.value }); },
    setDifficulty(event) {
        this.setData({ difficulty: event.currentTarget.dataset.value });
    },
    onCategory(event) {
        const categoryIndex = Number(event.detail.value);
        this.setData({ categoryIndex, category: this.data.categories[categoryIndex] });
    },
    saveRecipe() {
        if (!this.data.name.trim()) {
            wx.showToast({ title: '先写下菜名', icon: 'none' });
            return;
        }
        const ingredientLines = this.data.ingredientsText
            .split(/[，,、\n]/)
            .map((line) => line.trim())
            .filter(Boolean);
        if (!ingredientLines.length) {
            wx.showToast({ title: '至少填写一种食材', icon: 'none' });
            return;
        }
        const duration = Number(this.data.duration);
        if (!Number.isFinite(duration) || duration < 1 || duration > 1440) {
            wx.showToast({ title: '用时请填写 1～1440 分钟', icon: 'none' });
            return;
        }
        const tones = ['green', 'tomato', 'ocean', 'grain', 'berry'];
        const existing = this.data.recipeId ? (0, store_1.findRecipe)(this.data.recipeId) : undefined;
        const recipe = {
            id: existing?.id || `recipe-${Date.now()}`,
            name: this.data.name.trim(),
            initial: this.data.name.trim().slice(0, 1),
            category: this.data.category,
            duration: Math.round(duration),
            difficulty: this.data.difficulty,
            tone: existing?.tone || tones[Date.now() % tones.length],
            note: this.data.note.trim() || '这是家里新记下的一道菜。',
            ingredients: ingredientLines.map(parseIngredient),
        };
        if (existing)
            (0, store_1.updateRecipe)(recipe);
        else
            (0, store_1.addRecipe)(recipe);
        wx.showToast({ title: existing ? '菜谱已更新' : '已收入菜谱簿', icon: 'success' });
        setTimeout(() => wx.navigateBack(), 500);
    },
});
