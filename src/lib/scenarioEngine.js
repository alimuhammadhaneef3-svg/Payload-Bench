// Deterministic scenario engine — pure JS, no AI, no network

// Build a sample "valid" payload from a JSON schema
export function buildExampleFromSchema(schema, depth = 0) {
  if (!schema || depth > 4) return null
  if (schema.example !== undefined) return schema.example

  const type = schema.type

  if (type === 'object' || schema.properties) {
    const obj = {}
    const props = schema.properties || {}
    for (const [key, propSchema] of Object.entries(props)) {
      obj[key] = buildExampleFromSchema(propSchema, depth + 1)
    }
    return obj
  }

  if (type === 'array' || schema.items) {
    return [buildExampleFromSchema(schema.items || {}, depth + 1)]
  }

  if (type === 'integer' || type === 'number') return 123
  if (type === 'boolean') return true
  if (type === 'string') return 'sample-string'
  return null
}

// Extract the primary response schema from an OpenAPI operation
export function getPrimaryResponseSchema(operation) {
  const responses = operation.responses || {}
  const successCode = Object.keys(responses).find(
    (code) => String(code).startsWith('2')
  )
  if (!successCode) return null

  const content = responses[successCode]?.content
  if (!content) return null

  const jsonContent = content['application/json'] || Object.values(content)[0]
  return jsonContent?.schema || null
}

// Generate deterministic scenarios for one endpoint
export function generateScenariosForEndpoint(endpoint, operation) {
  const scenarios = []
  const primarySchema = getPrimaryResponseSchema(operation)
  const baseExample = primarySchema ? buildExampleFromSchema(primarySchema) : null

  // 1. Success (documented)
  scenarios.push({
    scenario_name: 'Success response',
    category: 'success',
    description: 'Documented successful response from the OpenAPI contract.',
    http_method: endpoint.method,
    endpoint_path: endpoint.path,
    response_status: 200,
    response_headers: { 'Content-Type': 'application/json' },
    response_body: baseExample,
    delay_ms: 0,
    network_error: false,
    status: 'generated',
  })

  // 2. Empty response (generic resilience)
  scenarios.push({
    scenario_name: 'Empty response',
    category: 'empty',
    description: 'Generic resilience scenario: endpoint returns empty data or empty array.',
    http_method: endpoint.method,
    endpoint_path: endpoint.path,
    response_status: 200,
    response_headers: { 'Content-Type': 'application/json' },
    response_body: primarySchema?.type === 'array' ? [] : {},
    delay_ms: 0,
    network_error: false,
    status: 'generated',
  })

  // 3. Null values / missing fields (generic)
  scenarios.push({
    scenario_name: 'Nullable / missing optional fields',
    category: 'null_values',
    description: 'Generic resilience scenario: optional properties omitted or null.',
    http_method: endpoint.method,
    endpoint_path: endpoint.path,
    response_status: 200,
    response_headers: { 'Content-Type': 'application/json' },
    response_body: null,
    delay_ms: 0,
    network_error: false,
    status: 'generated',
  })

  // 4. Unauthorized (generic)
  scenarios.push({
    scenario_name: 'Unauthorized',
    category: 'auth_failure',
    description: 'Generic resilience scenario: missing or invalid authentication.',
    http_method: endpoint.method,
    endpoint_path: endpoint.path,
    response_status: 401,
    response_headers: { 'Content-Type': 'application/json' },
    response_body: { error: 'Unauthorized' },
    delay_ms: 0,
    network_error: false,
    status: 'generated',
  })

  // 5. Forbidden (generic)
  scenarios.push({
    scenario_name: 'Forbidden',
    category: 'authorization_failure',
    description: 'Generic resilience scenario: authenticated user lacks permission.',
    http_method: endpoint.method,
    endpoint_path: endpoint.path,
    response_status: 403,
    response_headers: { 'Content-Type': 'application/json' },
    response_body: { error: 'Forbidden' },
    delay_ms: 0,
    network_error: false,
    status: 'generated',
  })

  // 6. Rate limited (generic)
  scenarios.push({
    scenario_name: 'Rate limited',
    category: 'rate_limit',
    description: 'Generic resilience scenario: too many requests.',
    http_method: endpoint.method,
    endpoint_path: endpoint.path,
    response_status: 429,
    response_headers: { 'Content-Type': 'application/json', 'Retry-After': '60' },
    response_body: { error: 'Too Many Requests' },
    delay_ms: 0,
    network_error: false,
    status: 'generated',
  })

  // 7. Server error (generic)
  scenarios.push({
    scenario_name: 'Server error',
    category: 'server_error',
    description: 'Generic resilience scenario: internal server failure.',
    http_method: endpoint.method,
    endpoint_path: endpoint.path,
    response_status: 500,
    response_headers: { 'Content-Type': 'application/json' },
    response_body: { error: 'Internal Server Error' },
    delay_ms: 0,
    network_error: false,
    status: 'generated',
  })

  // 8. Slow response (generic)
  scenarios.push({
    scenario_name: 'Slow response',
    category: 'slow_response',
    description: 'Generic resilience scenario: delayed response to test loading states.',
    http_method: endpoint.method,
    endpoint_path: endpoint.path,
    response_status: 200,
    response_headers: { 'Content-Type': 'application/json' },
    response_body: baseExample,
    delay_ms: 3000,
    network_error: false,
    status: 'generated',
  })

  // 9. Network failure (generic)
  scenarios.push({
    scenario_name: 'Network failure',
    category: 'network_failure',
    description: 'Generic resilience scenario: network error / offline state.',
    http_method: endpoint.method,
    endpoint_path: endpoint.path,
    response_status: 0,
    response_headers: null,
    response_body: null,
    delay_ms: 0,
    network_error: true,
    status: 'generated',
  })

  return scenarios
}