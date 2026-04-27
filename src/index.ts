import { Hono } from 'hono'

const app = new Hono()

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

app.post('/api/v1/signup', (c) => {
  return c.text('This is signup page')
})

app.post('/api/v1/signin', (c) => {
  return c.text('This is signup page')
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
