import { AppState, Recipe } from '../../models/types'
import { formatToday } from '../../utils/date'
import { generateShoppingList, getState, isShoppingListStale } from '../../services/store'

interface DishView extends Recipe {
  mealLabel: string
}

Page({
  data: {
    familyName: '',
    userName: '',
    userInitial: '',
    todayText: '',
    breakfast: null as DishView | null,
    lunch: [] as DishView[],
    dinner: [] as DishView[],
    pollCandidates: [] as Recipe[],
    votedRecipeId: '',
    remainingShopping: 0,
    shoppingStale: false,
  },

  onShow() {
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadData()
    wx.stopPullDownRefresh()
  },

  loadData() {
    const state: AppState = getState()
    if (!state.onboarded) {
      wx.reLaunch({ url: '/pages/onboarding/index' })
      return
    }
    const todayIndex = (new Date().getDay() || 7) - 1
    const day = state.weekMenu[todayIndex] || state.weekMenu[0]
    const resolveRecipe = (id: string) => state.recipes.find((recipe) => recipe.id === id)
    const makeDishes = (ids: string[], mealLabel: string) =>
      ids.map(resolveRecipe).filter(Boolean).map((recipe) => ({ ...(recipe as Recipe), mealLabel }))

    const breakfast = makeDishes(day.breakfast, '早')[0] || null
    const lunch = makeDishes(day.lunch, '午')
    const dinner = makeDishes(day.dinner, '晚')
    this.setData({
      familyName: state.familyName,
      userName: state.userName,
      userInitial: state.userName.slice(0, 1),
      todayText: formatToday(),
      breakfast,
      lunch,
      dinner,
      pollCandidates: state.recipes.slice(0, 3),
      votedRecipeId: state.votedRecipeId,
      remainingShopping: state.shoppingItems.filter((item) => !item.checked).length,
      shoppingStale: isShoppingListStale(),
    })
  },

  openWeekMenu() {
    wx.switchTab({ url: '/pages/menu/index' })
  },

  openVote() {
    wx.navigateTo({ url: '/pages/vote/index' })
  },

  openShopping() {
    const state = getState()
    if (!state.shoppingItems.length) generateShoppingList()
    wx.switchTab({ url: '/pages/shopping/index' })
  },
})
