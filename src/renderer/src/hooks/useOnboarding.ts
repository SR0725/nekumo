import { useState, useCallback, useEffect } from 'react'
import type { OnboardingState, OnboardingDialogueStep } from '@shared/types'

// 對話流程配置
const DIALOGUE_STEPS: OnboardingDialogueStep[] = [
  {
    step: 'welcome_greeting',
    message: '嗨！歡迎來到 Redia Coach！我是你的 AI 學習夥伴 🐱',
    needsUserInput: false,
    nextStepLogic: () => 'chat_tutorial'
  },
  {
    step: 'chat_tutorial',
    message: '你可以點擊我的對話泡泡來繼續對話，或者直接拖動我到你喜歡的位置～',
    needsUserInput: false,
    nextStepLogic: () => 'ray_threads_question'
  },
  {
    step: 'ray_threads_question',
    message: '在開始學習之前，我想問問你...你有在追蹤 Ray 的 threads 嗎？',
    options: ['有，我有在追蹤！', '沒有，不太熟悉'],
    needsUserInput: true,
    nextStepLogic: () => 'name_input'
  },
  {
    step: 'name_input',
    message: '', // 會根據上一個選擇動態設定
    placeholder: '請輸入你的名字...',
    needsUserInput: true,
    nextStepLogic: () => 'basic_tutorial'
  },
  {
    step: 'basic_tutorial',
    message: '', // 會根據用戶名字動態設定
    needsUserInput: false,
    nextStepLogic: () => 'main_interface'
  }
]

export function useOnboarding(): {
  state: OnboardingState
  getCurrentDialogue: () => OnboardingDialogueStep | null
  handleUserInteraction: (response: string | boolean) => void
  completeOnboarding: () => void
  skipOnboarding: () => void
  resetOnboarding: () => void
  isFirstTime: boolean
  isVisible: boolean
} {
  const [state, setState] = useState<OnboardingState>(() => ({
    currentStep: 'first_time_check',
    userData: {
      userName: null,
      followsRayThreads: null,
      hasCompletedOnboarding: false
    },
    isVisible: false,
    fadeInCompleted: false,
    conversationHistory: []
  }))

  // 檢查是否為第一次啟動
  const checkFirstTime = useCallback(async () => {
    try {
      const user = await window.api?.getUser()
      const hasOnboarded = localStorage.getItem('redia-onboarding-completed')

      if (hasOnboarded === 'true' && user?.name) {
        setState((prev) => ({
          ...prev,
          currentStep: 'completed',
          userData: {
            ...prev.userData,
            userName: user.name,
            hasCompletedOnboarding: true
          }
        }))
        return false
      } else {
        // 第一次啟動，開始新手引導
        setState((prev) => ({
          ...prev,
          currentStep: 'welcome_greeting',
          isVisible: true
        }))
        // 1秒後完成淡入
        setTimeout(() => {
          setState((prev) => ({ ...prev, fadeInCompleted: true }))
        }, 1000)
        return true
      }
    } catch (error) {
      console.error('Error checking first time:', error)
      return false
    }
  }, [])

  // 獲取當前步驟的對話內容
  const getCurrentDialogue = useCallback((): OnboardingDialogueStep | null => {
    const dialogue = DIALOGUE_STEPS.find((d) => d.step === state.currentStep)
    if (!dialogue) return null

    // 根據用戶選擇動態調整內容
    if (state.currentStep === 'name_input') {
      const followsRay = state.userData.followsRayThreads
      const message = followsRay
        ? '太棒了！既然你也有在追蹤 Ray，那我們一定會聊得很來～能告訴我你的名字嗎？'
        : '沒關係！Ray 是一個很厲害的開發者，之後有機會可以去看看他的內容。現在先告訴我你的名字吧？'

      return { ...dialogue, message }
    }

    if (state.currentStep === 'basic_tutorial') {
      const userName = state.userData.userName || '朋友'
      const message = `很高興認識你，${userName}！讓我快速介紹一下 Redia Coach 的功能...`

      return { ...dialogue, message }
    }

    return dialogue
  }, [state.currentStep, state.userData.followsRayThreads, state.userData.userName])

  // 處理用戶互動
  const handleUserInteraction = useCallback(
    (response: string | boolean) => {
      const currentDialogue = getCurrentDialogue()
      if (!currentDialogue) return

      // 記錄對話歷史
      setState((prev) => ({
        ...prev,
        conversationHistory: [
          ...prev.conversationHistory,
          {
            step: prev.currentStep,
            message: currentDialogue.message,
            userResponse: response,
            timestamp: Date.now()
          }
        ]
      }))

      // 處理不同步驟的回應
      switch (state.currentStep) {
        case 'ray_threads_question':
          setState((prev) => ({
            ...prev,
            userData: {
              ...prev.userData,
              followsRayThreads: response === '有，我有在追蹤！'
            },
            currentStep: 'name_input'
          }))
          break

        case 'name_input':
          if (typeof response === 'string' && response.trim()) {
            setState((prev) => ({
              ...prev,
              userData: {
                ...prev.userData,
                userName: response.trim()
              },
              currentStep: 'basic_tutorial'
            }))
            // 同時更新用戶資料
            window.api?.setUserName(response.trim())
          }
          break

        default:
          // 使用 nextStepLogic 決定下一步
          if (currentDialogue.nextStepLogic) {
            const nextStep = currentDialogue.nextStepLogic(response)
            setState((prev) => ({ ...prev, currentStep: nextStep }))
          }
          break
      }
    },
    [state.currentStep, getCurrentDialogue]
  )

  // 完成新手引導
  const completeOnboarding = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentStep: 'completed',
      userData: {
        ...prev.userData,
        hasCompletedOnboarding: true
      },
      isVisible: false
    }))
    localStorage.setItem('redia-onboarding-completed', 'true')
  }, [])

  // 跳過新手引導
  const skipOnboarding = useCallback(() => {
    completeOnboarding()
  }, [completeOnboarding])

  // 重置新手引導（for 開發測試）
  const resetOnboarding = useCallback(() => {
    localStorage.removeItem('redia-onboarding-completed')
    setState({
      currentStep: 'first_time_check',
      userData: {
        userName: null,
        followsRayThreads: null,
        hasCompletedOnboarding: false
      },
      isVisible: false,
      fadeInCompleted: false,
      conversationHistory: []
    })
  }, [])

  // 組件掛載時檢查第一次啟動
  useEffect(() => {
    checkFirstTime()
  }, [checkFirstTime])

  return {
    state,
    getCurrentDialogue,
    handleUserInteraction,
    completeOnboarding,
    skipOnboarding,
    resetOnboarding,
    isFirstTime: state.currentStep !== 'completed',
    isVisible: state.isVisible && !state.userData.hasCompletedOnboarding
  }
}
