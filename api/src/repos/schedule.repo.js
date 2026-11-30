import { prisma } from "../lib/prisma.js";

export const getAll = async (userId) => {
	return prisma.schedule.findMany({
		where: { userId: userId },
		include: {
			workouts: {
				include: {
					workout: {
						include: {
							category: true,
							exercises: true
						}
					}
				}
			}
		}
	});
};

export const create = async (data, userId) => {
	return prisma.schedule.create({
		data: {
			...data,
			userId: userId,
			workouts: {
				create: data.workouts || []
			}
		}
	});
};

export const update = async (scheduleId, data, userId) => {
	return prisma.schedule.update({
		where: { id: scheduleId, userId: userId },
		data: {
			...data,
			workouts: {
				deleteMany: {},
				create: data.workouts || []
			}
		}
	});
};

export const remove = async (scheduleId, userId) => {
	return prisma.schedule.delete({
		where: { id: scheduleId, userId: userId },
	});
};