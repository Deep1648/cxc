import { Recipe } from '../../models/types'
import { deleteRecipe, findRecipe, getRecipeUsageCount } from '../../services/store'

Page({
  data: {
    recipeId: '',
    recipe: null as Recipe | null,
    usageCount: 0,
  },

  onLoad(options: { id?: string }) {
    if (!options.id) {
      wx.navigateBack()
      return
    }
    this.setData({ recipeId: options.id })
  },

  onShow() {
    const recipeId = this.data.recipeId
    if (!recipeId) return
    const recipe = findRecipe(recipeId)
    if (!recipe) {
      wx.showToast({ title: '这道菜已经不在菜谱簿里了', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 450)
      return
    }
    this.setData({ recipe, usageCount: getRecipeUsageCount(recipeId) })
    wx.setNavigationBarTitle({ title: recipe.name })
  },

  editRecipe() {
    if (!this.data.recipe) return
    wx.navigateTo({ url: `/pages/recipes/edit?id=${this.data.recipe.id}` })
  },

  deleteRecipe() {
    const recipe = this.data.recipe
    if (!recipe) return
    const usageNote = this.data.usageCount
      ? `它已出现在本周菜单 ${this.data.usageCount} 次，删除后会同时从本周菜单移除。`
      : '删除后无法恢复。'
    wx.showModal({
      title: `删除“${recipe.name}”？`,
      content: usageNote,
      confirmText: '删除菜谱',
      confirmColor: '#d94f3d',
      success: (result: any) => {
        if (!result.confirm) return
        deleteRecipe(recipe.id)
        wx.showToast({ title: '已从菜谱簿移除', icon: 'success' })
        setTimeout(() => wx.navigateBack(), 450)
      },
    })
  },
})
