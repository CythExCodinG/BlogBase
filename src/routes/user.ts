import { Hono } from "hono";
import { withAccelerate } from '@prisma/extension-accelerate'
import { PrismaClient } from '@prisma/client/edge';
import { jwt } from 'hono/jwt'
import type { JwtVariables } from 'hono/jwt'
import { decode, sign, verify } from 'hono/jwt'
import { json } from 'node:stream/consumers';
import { signinInput, signupInput } from "common-medium";
import { error } from "node:console";

type Variables = JwtVariables
export const userRouter = new Hono<{
  Bindings: {
    DATABASE_URL: string,
    JWT_SECRET: string
  },
  Variable: Variables
}>()

userRouter.post('/signup', async (c) => {
  if (!c.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing");
  }
  const prisma = new PrismaClient({
    accelerateUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate())

  const body = await c.req.json();
  const { success } = signupInput.safeParse(body);

  if (!success) {
    c.status(411);
    return c.json({
      message: "Incorrect Input"
    })
  }

  try {
    const user = await prisma.user.create({
      data: {
        email: body.email,
        password: body.password,
        name: body.name
      },
    })

    const secret = c.env.JWT_SECRET
    const jwt = await sign({
      id: user.id
    }, secret)
    return c.json({ jwt }, c.text("Registered successfully"))
  } catch (e) {
    console.error("Prisma Error:", e);
    c.status(411)
    return c.text('Error login Unvalid')
  }
})

userRouter.post('/signin', async (c) => {
  if (!c.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing");
  }
  const prisma = new PrismaClient({
    accelerateUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate())

  const body = await c.req.json()
  const { success } = signupInput.safeParse(body);

  if (!success) {
    c.status(411);
    return c.json({
      message: "Incorrect Input"
    })
  }

  const user = await prisma.user.findFirst({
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