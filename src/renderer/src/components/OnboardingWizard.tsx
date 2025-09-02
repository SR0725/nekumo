import React, { useEffect } from 'react'
import { useOnboarding } from '../hooks/useOnboarding'
import DraggableAvatarBubble from './DraggableAvatarBubble'
import type { UserInteractionData } from './DialogueBubble'

interface OnboardingWizardProps {
  avatarWidth?: number
  avatarHeight?: number
  onComplete?: () => void
}

export default function OnboardingWizard({
  avatarWidth = 200,
  avatarHeight = 200,
  onComplete
}: OnboardingWizardProps): React.JSX.Element | null {
  const { state, getCurrentDialogue, handleUserInteraction, completeOnboarding, isVisible } =
    useOnboarding()

  // 當新手引導完成時通知父組件
  useEffect(() => {
    if (state.currentStep === 'main_interface') {
      // 完成基礎教學後，延遲一下再進入主界面
      const timer = setTimeout(() => {
        completeOnboarding()
        onComplete?.()
      }, 2000)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [state.currentStep, completeOnboarding, onComplete])

  // 如果不需要顯示或已經完成，則不渲染
  if (!isVisible || state.currentStep === 'completed') {
    return null
  }

  const currentDialogue = getCurrentDialogue()
  if (!currentDialogue) {
    return null
  }

  // 處理用戶互動
  const handleAdvance = (data: UserInteractionData = {}): void => {
    if (currentDialogue.needsUserInput) {
      // 需要用戶輸入的情況
      if (state.currentStep === 'ray_threads_question' && data.selectedOption) {
        handleUserInteraction(data.selectedOption)
      } else if (state.currentStep === 'name_input' && data.inputValue) {
        handleUserInteraction(data.inputValue.trim())
      }
    } else {
      // 不需要用戶輸入，直接進入下一步
      handleUserInteraction('')
    }
  }

  // 淡入動畫的 className
  const fadeInClassName = `fixed inset-0 bg-black/70 flex items-center justify-center z-[1000] transition-opacity duration-1000 ease-in-out ${
    state.fadeInCompleted ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
  }`

  // 特殊處理 - 基礎教學步驟 (左下角布局)
  if (state.currentStep === 'basic_tutorial') {
    return (
      <div className={fadeInClassName}>
        <div className="absolute bottom-6 left-6 flex items-end gap-6">
          {/* 左側：Avatar */}
          <DraggableAvatarBubble
            chatText={currentDialogue.message}
            onAdvance={handleAdvance}
            avatarWidth={avatarWidth}
            avatarHeight={avatarHeight}
            avatarScaleMode="contain"
            avatarSmoothing
            initialPosition={{ x: 0, y: 0 }}
            isDraggable={false}
            eyesOptions={{
              leftEyeCenterSrc: { x: 453, y: 325 },
              rightEyeCenterSrc: { x: 710, y: 325 },
              eyeEllipseRadiusSrc: { radiusX: 42, radiusY: 48 },
              pupilBaseSizePx: 36,
              pupilVisibleFrames: [0],
              debugEyes: false
            }}
          />

          {/* 右側：功能介紹 */}
          <div className="bg-black/60 backdrop-blur-sm rounded-2xl p-6 max-w-md text-stone-300 text-sm mb-16">
            <div className="space-y-3">
              <p className="flex items-start gap-2">
                <span className="text-amber-400">🎯</span>
                <span>
                  <strong>課程選擇</strong>：選擇預設課程或自由探索任何技術主題
                </span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-blue-400">🤖</span>
                <span>
                  <strong>AI 指導</strong>：我會在你的螢幕上提供即時視覺化指引
                </span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-green-400">📚</span>
                <span>
                  <strong>從做中學</strong>：跟隨步驟實際操作，而不是只看影片
                </span>
              </p>
              <p className="text-stone-400 text-xs mt-4 text-center">
                準備好開始你的學習之旅了嗎？
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={fadeInClassName}>
      <DraggableAvatarBubble
        chatText={currentDialogue.message}
        onAdvance={handleAdvance}
        options={currentDialogue.options}
        placeholder={currentDialogue.placeholder}
        avatarWidth={avatarWidth}
        avatarHeight={avatarHeight}
        avatarScaleMode="contain"
        avatarSmoothing
        isRelative
        isDraggable={false}
        eyesOptions={{
          leftEyeCenterSrc: { x: 453, y: 325 },
          rightEyeCenterSrc: { x: 710, y: 325 },
          eyeEllipseRadiusSrc: { radiusX: 42, radiusY: 48 },
          pupilBaseSizePx: 36,
          pupilVisibleFrames: [0],
          debugEyes: false
        }}
      />
    </div>
  )
}

// 開發用的重置函數組件
export function OnboardingDevTools(): React.JSX.Element {
  const { resetOnboarding, skipOnboarding } = useOnboarding()

  // 只在開發環境下顯示
  if (process.env.NODE_ENV !== 'development') {
    return <></>
  }

  return (
    <div className="fixed top-4 right-4 z-[9999] space-x-2">
      <button
        onClick={resetOnboarding}
        className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600"
      >
        Reset Onboarding
      </button>
      <button
        onClick={skipOnboarding}
        className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
      >
        Skip Onboarding
      </button>
    </div>
  )
}
