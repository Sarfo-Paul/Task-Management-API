import { Request, Response } from 'express';
import prisma from '../config/db';
import { z } from 'zod';

const taskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  dueDate: z.string().datetime().optional(),
});

export const createTask = async (req: Request, res: Response) => {
  const parsed = taskSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ status: 'error', message: parsed.error.format() });
  }

  const task = await prisma.task.create({
    data: {
      ...parsed.data,
      userId: req.user!.userId,
    },
  });

  res.status(201).json({ status: 'success', data: task });
};

export const getTasks = async (req: Request, res: Response) => {
  const { status, priority, search, page = '1', limit = '10' } = req.query;

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);

  const whereClause: any = { userId: req.user!.userId };
  
  if (status) whereClause.status = status;
  if (priority) whereClause.priority = priority;
  if (search) {
    whereClause.title = { contains: search as string };
  }

  const tasks = await prisma.task.findMany({
    where: whereClause,
    skip: (pageNum - 1) * limitNum,
    take: limitNum,
    orderBy: { createdAt: 'desc' },
  });

  const total = await prisma.task.count({ where: whereClause });

  res.status(200).json({ 
    status: 'success', 
    data: tasks,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    }
  });
};

export const getTaskById = async (req: Request, res: Response) => {
  const task = await prisma.task.findFirst({
    where: { id: req.params.id as string, userId: req.user!.userId },
  });

  if (!task) {
    return res.status(404).json({ status: 'error', message: 'Task not found' });
  }

  res.status(200).json({ status: 'success', data: task });
};

export const updateTask = async (req: Request, res: Response) => {
  const parsed = taskSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ status: 'error', message: parsed.error.format() });
  }

  const existingTask = await prisma.task.findFirst({
    where: { id: req.params.id as string, userId: req.user!.userId },
  });

  if (!existingTask) {
    return res.status(404).json({ status: 'error', message: 'Task not found' });
  }

  const updatedTask = await prisma.task.update({
    where: { id: req.params.id as string },
    data: parsed.data,
  });

  res.status(200).json({ status: 'success', data: updatedTask });
};

export const deleteTask = async (req: Request, res: Response) => {
  const existingTask = await prisma.task.findFirst({
    where: { id: req.params.id as string, userId: req.user!.userId },
  });

  if (!existingTask) {
    return res.status(404).json({ status: 'error', message: 'Task not found' });
  }

  await prisma.task.delete({
    where: { id: req.params.id as string },
  });

  res.status(204).send();
};
