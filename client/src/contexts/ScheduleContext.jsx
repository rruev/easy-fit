import { createContext, useState, useMemo, useCallback, useEffect } from 'react';
import { scheduleService } from '../services';

export const ScheduleContext = createContext();

export const ScheduleProvider = ({ children }) => {
        const [schedule, setSchedule] = useState({ workouts: []});
        const [loading, setLoading] = useState(false);
        const [error, setError] = useState(null);
    
        const fetchSchedule = useCallback(async () => {
            try {
                const data = await scheduleService.getSchedule();
                setLoading(true);
                setError(null);
                if (data) setSchedule(data);
            } catch (error) {
                setError(error);
                console.error('Error fetching schedules:', error);
            } finally {
                setLoading(false);
            }
        }, []);
    
        const createOrUpdate = useCallback(async (scheduleData, scheduleId=undefined) => {
            try {
                setLoading(true);
                setError(null);
                const data = await scheduleService.createOrUpdate(scheduleData, scheduleId);
                setSchedule(data);
            } catch (error) {
                setError(error);
                console.error('Error creating or updating schedule:', error);
            } finally {
                setLoading(false);
            }
        }, []);
    
        const remove = useCallback(async (scheduleId) => {
            try {
                setLoading(true);
                setError(null);
                const data = await scheduleService.remove(scheduleId);
                setSchedule(data);
            } catch (error) {
                setError(error);
                console.error('Error removing schedule:', error);
            } finally {
                setLoading(false);
            }
        }, []);
    
        useEffect(() => {
            fetchSchedule();
        }, [fetchSchedule]);

    const value = useMemo(() => ({ 
        schedule, 
        setSchedule, 
        createOrUpdate, 
        remove, 
        fetchSchedule,
        loading,
        error
     }), [schedule, createOrUpdate, remove, fetchSchedule, loading, error]);

    return (
        <ScheduleContext.Provider value={value}>
            {children}
        </ScheduleContext.Provider>
    );
};