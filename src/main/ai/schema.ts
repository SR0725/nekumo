import { z } from 'zod'

// 用於 SDK 的 Zod schema（同時作為本地型別保護）
export const AiTooltipTextSchema = z.object({
  type: z.literal('text'),
  text: z.string(),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  fontSize: z.number().int().nullable(),
  color: z.string().nullable()
})

export const AiTooltipMarkSchema = z.object({
  type: z.literal('mark'),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  width: z.number().min(0).max(100),
  height: z.number().min(0).max(100),
  color: z.string().nullable(),
  displayText: z.string().nullable(),
  textFontSize: z.number().int().nullable(),
  textColor: z.string().nullable()
})

export const AiTooltipSchema = z.discriminatedUnion('type', [
  AiTooltipTextSchema,
  AiTooltipMarkSchema
])

export const AiDecisionSchema = z.object({
  noAction: z.boolean(),
  chatText: z.string().nullable(),
  tooltips: z.array(AiTooltipSchema).nullable(),
  newMemory: z.string().nullable(),
  currentStep: z.string().nullable()
})

export type ParsedAiDecision = z.infer<typeof AiDecisionSchema>

// 提供給 OpenAI Structured Outputs 的 JSON Schema 版本
export const AiDecisionJsonSchema = {
  type: 'object',
  properties: {
    noAction: { type: 'boolean' },
    chatText: { anyOf: [{ type: 'string' }, { type: 'null' }] },
    tooltips: {
      anyOf: [
        { type: 'null' },
        {
          type: 'array',
          items: {
            anyOf: [
              {
                type: 'object',
                properties: {
                  type: { const: 'text' },
                  text: { type: 'string' },
                  x: { type: 'number', minimum: 0, maximum: 100 },
                  y: { type: 'number', minimum: 0, maximum: 100 },
                  fontSize: { type: 'integer' },
                  color: { type: 'string' }
                },
                required: ['type', 'text', 'x', 'y'],
                additionalProperties: false
              },
              {
                type: 'object',
                properties: {
                  type: { const: 'mark' },
                  x: { type: 'number', minimum: 0, maximum: 100 },
                  y: { type: 'number', minimum: 0, maximum: 100 },
                  width: { type: 'number', minimum: 0, maximum: 100 },
                  height: { type: 'number', minimum: 0, maximum: 100 },
                  color: { type: 'string' },
                  displayText: { type: 'string' },
                  textFontSize: { type: 'integer' },
                  textColor: { type: 'string' }
                },
                required: ['type', 'x', 'y', 'width', 'height'],
                additionalProperties: false
              }
            ]
          }
        }
      ]
    },
    newMemory: { anyOf: [{ type: 'string' }, { type: 'null' }] },
    currentStep: { anyOf: [{ type: 'string' }, { type: 'null' }] }
  },
  required: ['noAction', 'chatText', 'tooltips', 'newMemory', 'currentStep'],
  additionalProperties: false
} as const
