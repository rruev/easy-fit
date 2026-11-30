import { scheduleService } from "../services/index.js";
import { getErrors } from "../utils/errors.util.js";

export const getAll = async (req, res) => {
    const userId = req.user.id;
    try {
        const schedule = await scheduleService.getAll(userId);
        res.json(schedule);
    } catch (error) {
        res.status(400).json(getErrors(error));
    }
};

export const createOrUpdate = async (req, res) => {
    const { scheduleId } = req.query;
    const userId = req.user.id;
    const data = req.body;
    try {
        const schedule = await scheduleService.createOrUpdate(data, userId, scheduleId);
        res.json(schedule);
    } catch (error) {
        res.status(400).json(getErrors(error));
    }
};

export const remove = async (req, res) => {
    const { scheduleId } = req.params;
    const userId = req.user.id;
    try {
        const schedule = await scheduleService.remove(scheduleId, userId);
        res.json(schedule);
    } catch (error) {
        res.status(400).json(getErrors(error));
    }
};