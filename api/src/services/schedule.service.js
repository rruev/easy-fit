import { scheduleRepo } from "../repos/index.js";

export const getAll = async (userId) => {
    return scheduleRepo.getAll(userId);
};

export const createOrUpdate = async (data, userId, scheduleId=undefined) => {
    if (scheduleId) {
        return scheduleRepo.update(scheduleId, data, userId);
    } else {
        data.name = "My Schedule";
        return scheduleRepo.create(data, userId);
    }
};

export const remove = async (scheduleId, userId) => {
    return scheduleRepo.remove(scheduleId, userId);
};