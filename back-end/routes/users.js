const user = [{
  id: 1,
  email: "test@mail.com",
  password: "motdepasse123"
}]

export default async function userRoutes(fastify, opts) {
  const createUserSchema = {
    body: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', format: 'email' },
        password: { type: 'string', minLength: 8 }
      },
      additionalProperties: false
    },
    response: {
      201: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          email: { type: 'string' }
        }
      }
    }
  }

  fastify.get('/', async (request, reply) => {
    return user
  })

  fastify.post('/', { schema: createUserSchema }, async (request, reply) => {
    const { email, password } = request.body
    reply.code(201)
    return { id: 1, email, password }
  })
}