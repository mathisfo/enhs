import { z } from "zod";

import {
  adminProcedure,
  createTRPCRouter,
  publicProcedure,
} from "@/server/api/trpc";

export const newsRouter = createTRPCRouter({
  /** Public feed: only published items, newest first, paginated. */
  list: publicProcedure
    .input(
      z
        .object({
          page: z.number().int().min(1).default(1),
          pageSize: z.number().int().min(1).max(50).default(3),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const page = input?.page ?? 1;
      const pageSize = input?.pageSize ?? 3;

      const [items, total] = await Promise.all([
        ctx.db.news.findMany({
          where: { published: true },
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize,
          include: { author: { select: { name: true } } },
        }),
        ctx.db.news.count({ where: { published: true } }),
      ]);

      return { items, total, page, pageSize };
    }),

  /** Admin view: all items including unpublished drafts. */
  listAll: adminProcedure.query(({ ctx }) => {
    return ctx.db.news.findMany({
      orderBy: { createdAt: "desc" },
      include: { author: { select: { name: true } } },
    });
  }),

  create: adminProcedure
    .input(
      z.object({
        title: z.string().min(1, "Tittel er påkrevd").max(200),
        content: z.string().min(1, "Innhold er påkrevd"),
        published: z.boolean().optional(),
      }),
    )
    .mutation(({ ctx, input }) => {
      return ctx.db.news.create({
        data: {
          title: input.title,
          content: input.content,
          published: input.published ?? true,
          author: { connect: { id: ctx.session.user.id } },
        },
      });
    }),

  setPublished: adminProcedure
    .input(z.object({ id: z.number().int(), published: z.boolean() }))
    .mutation(({ ctx, input }) => {
      return ctx.db.news.update({
        where: { id: input.id },
        data: { published: input.published },
      });
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(({ ctx, input }) => {
      return ctx.db.news.delete({ where: { id: input.id } });
    }),
});
