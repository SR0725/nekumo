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
