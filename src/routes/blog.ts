import { Hono } from "hono";
import { withAccelerate } from '@prisma/extension-accelerate'
import { PrismaClient } from '@prisma/client/edge';
import { jwt } from 'hono/jwt'
import type { JwtVariables } from 'hono/jwt'
import { decode, sign, verify } from 'hono/jwt'
import { json } from 'node:stream/consumers';
import { JWTPayload } from "hono/utils/jwt/types";
import { error } from "node:console";



type JwtPayload = {
  id: string
}
export const blogRouter = new Hono<{
  Bindings: {
    DATABASE_URL: string,
    JWT_SECRET: string
  },
  Variables: {
    userId: string
  }
}>()

blogRouter.use("/*", async (c, next) => {
  const authHeader = c.req.header("Authorization") || ""

  const user = await verify(authHeader, c.env.JWT_SECRET, "HS256") as JwtPayload
  if (user) {
    c.set("userId", user.id)
    await next()
  } else {
    c.status(403)
    c.json({
      Error: "An error occurred"
    })
  }
})

blogRouter.post('/', async (c) => {
  const body = await c.req.json()
  const userId = c.get("userId")

  const prisma = new PrismaClient({
    accelerateUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate())


  const blog = await prisma.post.create({
    data: {
      title: body.title,
      content: body.content,
      authorId: userId
    }
  })
  return c.text('blog create successfully')
})

blogRouter.put('/:id', async (c) => {
  const body = await c.req.json()
  const postId = c.req.param("id")

  const prisma = new PrismaClient({
    accelerateUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate())

  const blog = await prisma.post.update({
    where: {
      id: postId
    },
    data: {
      title: body.title,
      content: body.content,
    }
  })
  return c.text('Blog updated succesfully page')
})

blogRouter.get("/bulk", async (c) => {
  const user = c.get("userId")
  const prisma = new PrismaClient({
    accelerateUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate())
  try {
    const blog = await prisma.post.findMany({
      where: {
        authorId: user
      }
    })
    return c.json({ blog })
  } catch (e) {
    c.status(404)
    c.json({ error: "blog no found" })
  }
})

blogRouter.get('/:id', async (c) => {

  const body = await c.req.json()
  const prisma = new PrismaClient({
    accelerateUrl: c.env.DATABASE_URL,
  }).$extends(withAccelerate())

  const blog = await prisma.post.findFirst({
    where: {
      id: body.id
    }
  })
  return c.json({
    blog
  })
})

// blogRouter.get("/bulk", async (c) => {
//   const user = c.get("userId")
//   console.log(user)
//   const prisma = new PrismaClient({
//     accelerateUrl: c.env.DATABASE_URL,
//   }).$extends(withAccelerate())
//   try {
//     const blog = await prisma.post.findMany({
//       where: {
//         authorId: user
//       }
//     })
//     c.json({ blog })
//   } catch (e) {
//     c.status(404)
//     c.json({ error: "blog no found" })
//   }
// })