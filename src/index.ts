import { Hono } from 'hono'
import { withAccelerate } from '@prisma/extension-accelerate'
import { PrismaClient } from '@prisma/client/edge'
import { sign, verify } from 'hono/jwt';
const app = new Hono<{
  Bindings: {
    DATABASE_URL: string
    JWT_SECRET: string
  }
}>();

app.use('/api/v1/blog/*', async (c, next) => {
  //Get the header 
  //Verify the header
  //if the header is true proceed
  //else return status code 403 error
  const header = c.req.header("authorization") || "";
  //@ts-ignore
  const response = verify(header, c.env.JWT_SECRET)
  if
  await next()
})

app.get('/', (c) => {

  return c.text('Hello Hono!')
})

app.post('/api/v1/signup', async (c) => {
  const prisma = new PrismaClient({
    datasourceUrl: c.env.DATABASE_URL,

  }).$extends(withAccelerate())

  const body = await c.req.json();
  await prisma.user.create({
    data: {
      email: body.email,
      password: body.password,
    },
  })

  return c.text('This is signup page')
})

app.post('/api/v1/signin', async (c) => {
  const prisma = new PrismaClient({
    datasourceUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate())

  const body = await c.req.json()
  const user = await prisma.user.findUnique({
    where: {
      email: body.email,
      password: body.password
    }
  })
  if (!user) {
    c.status(403);
    return c.json({ error: "User not found" })
  }

  const jwt = await sign({ id: user.id }, c.env.JWT_SECRET)
  return c.json({ jwt });
})

app.post('/api/v1/blog', (c) => {
  return c.text('This is post blog page')
})

app.put('/api/v1/blog', (c) => {
  return c.text('This is blog page')
})

app.get('/api/v1/blog/:id', (c) => {
  return c.text('This is view one blog page')
})

export default app
