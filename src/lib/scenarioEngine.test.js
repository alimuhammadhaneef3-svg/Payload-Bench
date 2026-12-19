import { describe, it, expect } from 'vitest'
import {
  buildExampleFromSchema,
  generateScenariosForEndpoint,
  getPrimaryResponseSchema,
} from './scenarioEngine.js'

describe('scenarioEngine', () => {
  it('builds an example object from a JSON schema', () => {
    const schema = {
      type: 'object',
      properties: {
        id: { type: 'integer' },
        name: { type: 'string' },
        active: { type: 'boolean' },
      },
    }
    const example = buildExampleFromSchema(schema)
    expect(example).toEqual({
      id: 123,
      name: 'sample-string',
      active: true,
    })
  })

  it('extracts primary 2xx response schema', () => {
    const operation = {
      responses: {
        '201': {
          description: 'Created',
          content: {
            'application/json': {
              schema: { type: 'object' },
            },
          },
        },
        '400': { description: 'Bad request' },
      },
    }
    const schema = getPrimaryResponseSchema(operation)
    expect(schema).toEqual({ type: 'object' })
  })

  it('generates the 9 deterministic scenario categories', () => {
    const endpoint = { method: 'GET', path: '/orders' }
    const operation = {
      responses: {
        '200': {
          description: 'OK',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  orders: { type: 'array', items: { type: 'object' } },
                },
              },
            },
          },
        },
      },
    }
    const scenarios = generateScenariosForEndpoint(endpoint, operation)
    expect(scenarios).toHaveLength(9)
    expect(scenarios.map((s) => s.category)).toEqual([
      'success',
      'empty',
      'null_values',
      'auth_failure',
      'authorization_failure',
      'rate_limit',
      'server_error',
      'slow_response',
      'network_failure',
    ])
  })
})