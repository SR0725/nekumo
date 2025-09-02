import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { User, Course } from '@shared/types'
import bgTexture from '../../assets/renderer-background.png'
import HeaderBar from './components/HeaderBar'
import CourseCarousel from './components/CourseCarousel'
import PreviewModal from './components/PreviewModal'
import DraggableAvatarBubble from './components/DraggableAvatarBubble'
import OnboardingWizard, { OnboardingDevTools } from './components/OnboardingWizard'
import { useOnboarding } from './hooks/useOnboarding'

function App(): React.JSX.Element {
  const [user, setUser] = useState<User | null>(null)
  const [editingName, setEditingName] = useState('')
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  // 新手引導狀態
  const { isFirstTime, state: onboardingState } = useOnboarding()

  useEffect(() => {
    let unsubscribe: (() => void) | undefined
    ;(async () => {
      const u = await window.api.getUser()
      setUser(u)
      setEditingName(u.name || '')
      unsubscribe = window.api.onUserUpdated((nu) => setUser(nu))
    })()
    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  const onSaveName = async (): Promise<void> => {
    await window.api.setUserName(editingName.trim())
  }

  const openPreview = (course: Course): void => {
    setSelectedCourse(course)
    setPreviewOpen(true)
  }

  const startCourse = async (): Promise<void> => {
    if (!selectedCourse) return
    await window.api.setCurrentCourse(selectedCourse)
    setPreviewOpen(false)
  }

  // 判斷是否應該顯示課程列表
  // 條件：1. 新手引導完成後 (!isFirstTime)，或 2. 正在進行 basic_tutorial 步驟
  const shouldShowCourses = !isFirstTime || onboardingState.currentStep === 'basic_tutorial'

  // 處理新手引導完成
  const handleOnboardingComplete = (): void => {
    // 新手引導完成後的處理邏輯
    // 這裡可以添加一些歡迎動畫或其他邏輯
  }

  return (
    <>
      {/* 開發工具 */}
      <OnboardingDevTools />

      {/* 新手引導 */}
      {isFirstTime && (
        <OnboardingWizard
          avatarWidth={240}
          avatarHeight={240}
          onComplete={handleOnboardingComplete}
        />
      )}

      {/* 主應用界面 */}
      <div
        className="relative min-h-screen text-stone-200"
        style={{
          backgroundImage: `url(${bgTexture})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <HeaderBar
          userName={user?.name ?? null}
          editingName={editingName}
          onEditingNameChange={setEditingName}
          onSaveName={onSaveName}
        />

        {/* Main content */}
        <div className="relative z-10 max-w-6xl mx-auto pb-14">
          {/* 課程列表 - 根據新手引導狀態控制顯示 */}
          <AnimatePresence>
            {shouldShowCourses && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              >
                <CourseCarousel onSelect={openPreview} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* 填充空間，保持布局穩定 */}
          {!shouldShowCourses && <div className="h-64" />}
        </div>

        {/* 固定在左下角的對話泡泡 - 僅在非新手引導狀態下顯示 */}
        <AnimatePresence>
          {!isFirstTime && (
            <motion.div
              className="fixed bottom-6 left-6 z-20"
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <DraggableAvatarBubble
                chatText={'點擊以開始對話'}
                onAdvance={() => {}}
                avatarWidth={200}
                avatarHeight={200}
                avatarScaleMode="contain"
                avatarSmoothing
                initialPosition={{ x: 0, y: 0 }}
                eyesOptions={{
                  leftEyeCenterSrc: { x: 453, y: 325 },
                  rightEyeCenterSrc: { x: 710, y: 325 },
                  eyeEllipseRadiusSrc: { radiusX: 42, radiusY: 48 },
                  pupilBaseSizePx: 36,
                  pupilVisibleFrames: [0],
                  debugEyes: false
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {previewOpen && selectedCourse && (
          <PreviewModal
            course={selectedCourse}
            onClose={() => setPreviewOpen(false)}
            onStart={startCourse}
          />
        )}
      </div>
    </>
  )
}

export default App
