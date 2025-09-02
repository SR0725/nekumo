import { generateObject, streamObject } from 'ai'
import { openai, createOpenAI } from '@ai-sdk/openai'
import { google, createGoogleGenerativeAI } from '@ai-sdk/google'
import { anthropic, createAnthropic } from '@ai-sdk/anthropic'
import { xai, createXai } from '@ai-sdk/xai'

import { AiDecisionSchema, ParsedAiDecision } from './schema'
import { SYSTEM_PROMPT, USER_INSTRUCTION_TEMPLATE } from './prompt'
import { promises as fsp } from 'fs'
import type { LanguageModel, LanguageModelUsage } from 'ai'

export type EngineInput = {
  goal: string
  currentStep: string | null
  notes: string | null
  screenshotBase64: string
}

export class TutorEngine {
  private readonly model: string
  private readonly modelInstance: LanguageModel
  private readonly debugDump: boolean

  private static readonly MODEL_PROVIDERS: Record<
    string,
    'openai' | 'google' | 'anthropic' | 'xai'
  > = {
    'gpt-4.1': 'openai',
    'gpt-5': 'openai',
    'gpt-5-mini': 'openai',
    'gpt-5-nano': 'openai',
    'grok-4': 'xai',
    'gemini-2.5-pro': 'google',
    'gemini-2.5-flash': 'google',
    'gemini-2.5-flash-lite': 'google',
    'claude-opus-4-20250514': 'anthropic',
    'claude-sonnet-4-20250514': 'anthropic'
  }

  constructor(model = 'gpt-5-mini') {
    this.debugDump = true

    // 嘗試從 Vite/Electron 及一般環境變數讀取設定
    const viteEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    const envModel = viteEnv?.VITE_AI_MODEL ?? process.env.VITE_AI_MODEL ?? process.env.AI_MODEL
    this.model = envModel ?? model

    // 根據模型名稱自動選擇提供商
    const provider = TutorEngine.MODEL_PROVIDERS[this.model]
    if (!provider) {
      throw new Error(`Unsupported model: ${this.model}`)
    }

    // 根據提供商初始化模型實例
    this.modelInstance = this.initializeModel(provider, this.model, viteEnv)
  }

  private initializeModel(
    provider: 'openai' | 'google' | 'anthropic' | 'xai',
    modelName: string,
    viteEnv?: Record<string, string | undefined>
  ): LanguageModel {
    switch (provider) {
      case 'openai': {
        const apiKey =
          viteEnv?.VITE_OPENAI_API_KEY ??
          process.env.VITE_OPENAI_API_KEY ??
          process.env.OPENAI_API_KEY
        return apiKey ? createOpenAI({ apiKey })(modelName) : openai(modelName)
      }
      case 'google': {
        const apiKey =
          viteEnv?.VITE_GOOGLE_API_KEY ??
          process.env.VITE_GOOGLE_API_KEY ??
          process.env.GOOGLE_API_KEY
        return apiKey ? createGoogleGenerativeAI({ apiKey })(modelName) : google(modelName)
      }
      case 'anthropic': {
        const apiKey =
          viteEnv?.VITE_ANTHROPIC_API_KEY ??
          process.env.VITE_ANTHROPIC_API_KEY ??
          process.env.ANTHROPIC_API_KEY
        return apiKey ? createAnthropic({ apiKey })(modelName) : anthropic(modelName)
      }
      case 'xai': {
        const apiKey =
          viteEnv?.VITE_XAI_API_KEY ?? process.env.VITE_XAI_API_KEY ?? process.env.XAI_API_KEY
        return apiKey ? createXai({ apiKey })(modelName) : xai(modelName)
      }
      default:
        throw new Error(`Unknown provider: ${provider}`)
    }
  }

  async runOnce(input: EngineInput): Promise<{
    object: ParsedAiDecision
    usage: LanguageModelUsage
  }> {
    return await generateObject({
      model: this.modelInstance,
      schema: AiDecisionSchema,
      providerOptions: {
        openai: { imageDetail: 'low', reasoningEffort: 'low' }
      },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: USER_INSTRUCTION_TEMPLATE({
                goal: input.goal,
                currentStep: input.currentStep,
                notes: input.notes
              })
            },
            {
              type: 'image',
              image: `data:image/jpeg;base64,${input.screenshotBase64}`
            }
          ]
        }
      ]
    })
  }

  stream(input: EngineInput): ReturnType<typeof streamObject> {
    const inputText = USER_INSTRUCTION_TEMPLATE({
      goal: input.goal,
      currentStep: input.currentStep,
      notes: input.notes
    })
    if (this.debugDump) {
      void fsp.writeFile('inputText.txt', inputText)
    }

    return streamObject({
      model: this.modelInstance,
      schema: AiDecisionSchema,
      providerOptions: {
        openai: { imageDetail: 'high', reasoningEffort: 'low' }
      },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: inputText
            },
            {
              type: 'image',
              image: `data:image/jpeg;base64,${input.screenshotBase64}`
            }
          ]
        }
      ]
    })
  }
}
