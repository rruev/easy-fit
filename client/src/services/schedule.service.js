import api from './api';

export const getSchedule = async () => {
  try {
    const response = await api.get('/schedule');
    return response.data[0];
  } catch (error) {
    console.error('Error fetching schedules:', error);
    throw error;
  }
};

export const createOrUpdate = async (schedule, scheduleId) => {
  try {
    const response = await api.post(`/schedule${scheduleId ? `?scheduleId=${scheduleId}` : ''}`, schedule);
    return response.data;
  } catch (error) {
    console.error('Error creating or updating schedule:', error);
    throw error;
  }
};

export const remove = async (scheduleId) => {
  try {
    const response = await api.delete(`/schedule/${scheduleId}`);
    return response.data;
  } catch (error) {
    console.error('Error removing schedule:', error);
    throw error;
  }
};