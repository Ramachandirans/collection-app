import { z } from 'zod'

export const routeSchema = z.object({
  name: z.string().trim().min(1, 'Route name is required'),
  area: z.string().trim().min(1, 'Area or landmark details are required'),
  active: z.boolean(),
})

export type RouteInput = z.infer<typeof routeSchema>
