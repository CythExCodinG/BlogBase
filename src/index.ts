import { Hono } from 'hono'
import { withAccelerate } from '@prisma/extension-accelerate'
import { PrismaClient } from '@prisma/client/edge';
import { jwt } from 'hono/jwt'
import type { JwtVariables } from 'hono/jwt'
import { decode, sign, verify } from 'hono/jwt'
import { userRouter } from './routes/user'
import { json } from 'node:stream/consumers';
import { blogRouter } from './routes/blog';
type Variables = JwtVariables
const app = new Hono<{
  Bindings: {
    DATABASE_URL: string
    JWT_SECRET: string
  },
  Variables: Variables
}>();

app.route("api/v1/user", userRouter);
app.route("api/v1/blog", blogRouter);

app.get('/', (c) => {

  return c.text('Backend is working smoothly')
})



export default app
