import { MealType, Recipe } from '../../models/types'
import { addRecipeToMenu, getState, removeRecipeFromMenu } from '../../services/store'
import { getWeekNumber } from '../../utils/date'

interface MealView {
  key: MealType
  label: string
  hint: string
  items: Recipe[]
}

Page({
  data: {
    days: [] as any[],
    selectedIndex: 0,
    selectedDate: '',
    meals: [] as MealView[],
    recipes: [] as Recipe[],
    pickerVisible: false,
    pickerMeal: 'dinner' as MealType,
    pickerMealLabel: '晚餐',
    weekNumber: getWeekNumber(),
    repeatName: '',
    repeatCount: 0,
  },

  onShow() {
    const todayIndex = (new Date().getDay() || 7) - 1
    this.setData({ selectedIndex: todayIndex })
    this.loadData(todayIndex)
  },

  loadData(selectedIndex?: number) {
    const currentIndex = selectedIndex ?? this.data.selectedIndex
    const state = getState()
    const day = state.weekMenu[currentIndex]
    const resolve = (ids: string[]) =>
      ids.map((id) => state.recipes.find((recipe) => recipe.id === id)).filter(Boolean) as Recipe[]
    const meals: MealView[] = [
      { key: 'breakfast', label: '早餐', hint: '轻一点，慢慢醒', items: resolve(day.breakfast) },
      { key: 'lunch', label: '午餐', hint: '吃饱才有力气', items: resolve(day.lunch) },
      { key: 'dinner', label: '晚餐', hint: '全家坐下来吃', items: resolve(day.dinner) },
    ]
    const recipeCounts = new Map<string, number>()
    state.weekMenu.forEach((menuDay) => {
      ;(['breakfast', 'lunch', 'dinner'] as MealType[]).forEach((mealType) => {
        menuDay[mealType].forEach((id) => recipeCounts.set(id, (recipeCounts.get(id) || 0) + 1))
      })
    })
    const repeated = Array.from(recipeCounts.entries()).sort((a, b) => b[1] - a[1]).find((entry) => entry[1] > 1)
    const repeatedRecipe = repeated ? state.recipes.find((recipe) => recipe.id === repeated[0]) : undefined
    this.setData({
      days: state.weekMenu,
      selectedDate: day.dateLabel,
      meals,
      recipes: state.recipes,
      repeatName: repeatedRecipe?.name || '',
      repeatCount: repeated?.[1] || 0,
    })
  },

  selectDay(event: any) {
    const selectedIndex = Number(event.currentTarget.dataset.index)
    this.setData({ selectedIndex })
    this.loadData(selectedIndex)
  },

  openPicker(event: any) {
    const meal = event.currentTarget.dataset.meal as MealType
    const mealView = this.data.meals.find((item) => item.key === meal)
    this.setData({
      pickerVisible: true,
      pickerMeal: meal,
      pickerMealLabel: mealView?.label || '菜单',
    })
  },

  closePicker() {
    this.setData({ pickerVisible: false })
  },

  chooseRecipe(event: any) {
    const recipeId = event.currentTarget.dataset.id
    const selectedMeal = this.data.meals.find((item) => item.key === this.data.pickerMeal)
    if (selectedMeal?.items.some((item) => item.id === recipeId)) {
      wx.showToast({ title: '这一餐已经有这道菜了', icon: 'none' })
      return
    }
    addRecipeToMenu(this.data.selectedIndex, this.data.pickerMeal, recipeId)
    this.setData({ pickerVisible: false })
    this.loadData()
    wx.showToast({ title: '已放上餐桌', icon: 'success' })
  },

  removeRecipe(event: any) {
    const { id, meal } = event.currentTarget.dataset
    const recipe = this.data.recipes.find((item) => item.id === id)
    wx.showModal({
      title: `移除“${recipe?.name || '这道菜'}”？`,
      content: '只会从这一餐移除，菜谱仍会留在家庭菜谱簿里。',
      confirmText: '移除',
      success: (result: any) => {
        if (!result.confirm) return
        removeRecipeFromMenu(this.data.selectedIndex, meal, id)
        this.loadData()
      },
    })
  },
})
