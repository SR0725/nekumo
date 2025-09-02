export type User = {
  email: string
  name: string
  token?: string
}

export type CoarseRegion = { x: number; y: number; w: number; h: number }

export type VisionResult = {
  taskState: 'in_progress' | 'succeeded' | 'failed'
  nextStepText: string
  coarseRegion?: CoarseRegion
  confidence?: number
  altPaths?: string[]
  risks?: string[]
}

export type GuideStep = {
  id: string
  say: string
  visionTarget?: { text?: string[] }
  success?: { any?: string[] }
  riskWords?: string[]
}

export type GuideScript = { id: string; goal: string; steps: GuideStep[] }

export type GuideSession = {
  sessionId: string
  script: GuideScript
  currentStepIndex: number
  status: 'idle' | 'running' | 'paused' | 'completed' | 'stopped'
  lastVision?: VisionResult
  startedAt?: number
  updatedAt?: number
  history: Array<{
    stepId: string
    startedAt: number
    endedAt?: number
    result?: 'succeeded' | 'failed'
  }>
}

// Course types
export type CourseStep = { id: string; title?: string; content: string }
export type Course = {
  title: string
  description?: string
  image?: string
  steps: CourseStep[]
}
export type CourseStatus = '進行中' | '已完成' | '尚未開始'
export type CurrentCourse = {
  course: Course
  progress: number // 0..course.steps.length
  memory: string[]
  status: CourseStatus
}

// ===== AI 教學引擎結構 =====
export type AiTooltipText = {
  id: string
  type: 'text'
  text: string
  x: number
  y: number
  fontSize?: number | null
  color?: string | null
}

export type AiTooltipMark = {
  id: string
  type: 'mark'
  x: number
  y: number
  width: number
  height: number
  color?: string | null
  displayText?: string | null
  textFontSize?: number | null
  textColor?: string | null
}

export type AiTooltip = AiTooltipText | AiTooltipMark

// 模型最終輸出（以單一物件形式；若無動作以 noAction=true 表示）
export type AiDecision = {
  noAction: boolean
  chatText: string | null
  tooltips: AiTooltip[] | null
  newMemory: string | null
  currentStep: string | null
}

// Overlay UI 狀態（由 main/store 維護，renderer 訂閱顯示）
export type OverlayUIState = {
  chatText: string | null
  tooltips: AiTooltip[] | null
  debugText: string
}

// ===== 新手引導系統 =====
export type OnboardingStep =
  | 'first_time_check'
  | 'welcome_greeting'
  | 'chat_tutorial'
  | 'ray_threads_question'
  | 'name_input'
  | 'basic_tutorial'
  | 'main_interface'
  | 'completed'

export type OnboardingUserData = {
  userName: string | null
  followsRayThreads: boolean | null
  hasCompletedOnboarding: boolean
}

export type OnboardingState = {
  currentStep: OnboardingStep
  userData: OnboardingUserData
  isVisible: boolean
  fadeInCompleted: boolean
  conversationHistory: Array<{
    step: OnboardingStep
    message: string
    userResponse?: string | boolean
    timestamp: number
  }>
}

export type OnboardingDialogueStep = {
  step: OnboardingStep
  message: string
  options?: string[]
  placeholder?: string
  needsUserInput: boolean
  nextStepLogic?: (response: string | boolean) => OnboardingStep
}
