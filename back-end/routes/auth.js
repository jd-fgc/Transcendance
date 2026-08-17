export default async function authRoutes(fastify, opts) {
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


    fastify.post('/', { schema: createUserSchema }, async (request, reply) => {
        const { email, password } = request.body
        const hashpwd = await bcrypt.hash(password, 10)

        const new_user = await prisma.user.create({
        data: { email, password: hashpwd, username: email.split('@')[0] }
        })

        reply.code(201)
        return { id: new_user.id, email: new_user.email }
    })
}