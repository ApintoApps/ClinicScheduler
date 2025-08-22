
'use client';

import { useState, useEffect, useCallback } from 'react';

// This is a generic hook to manage any kind of data in localStorage.
export function useLocalStorageManager<T>(key: string, initialData: T[]) {
    const [data, setData] = useState<T[]>(() => {
        // This function now only runs on the client, preventing SSR issues.
        if (typeof window === 'undefined') {
            return initialData;
        }
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialData;
        } catch (error) {
            console.error(error);
            return initialData;
        }
    });

    // Effect to initialize data from localStorage on mount (client-side only)
    useEffect(() => {
        try {
            const item = window.localStorage.getItem(key);
            if (item) {
                setData(JSON.parse(item));
            } else {
                // If no data in localStorage, initialize it with the default data
                window.localStorage.setItem(key, JSON.stringify(initialData));
                setData(initialData);
            }
        } catch (error) {
            console.error(`Error reading localStorage key “${key}”:`, error);
        }
    }, [key, initialData]);

    // Effect to update localStorage whenever data changes
    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(data));
        } catch (error) {
            console.error(`Error setting localStorage key “${key}”:`, error);
        }
    }, [key, data]);

    const findItem = useCallback((predicate: (item: T) => boolean) => {
        return data.find(predicate);
    }, [data]);

    const addItem = useCallback((item: T) => {
        setData((prevData) => [...prevData, item]);
    }, []);

    const addBulkItems = useCallback((items: T[]) => {
        setData((prevData) => [...prevData, ...items]);
    }, []);

    const updateItem = useCallback((identifier: (item: T) => boolean, updatedItem: Partial<T>) => {
        setData((prevData) =>
            prevData.map((item) =>
                identifier(item) ? { ...item, ...updatedItem } : item
            )
        );
    }, []);

    const deleteItem = useCallback((identifier: (item: T) => boolean) => {
        setData((prevData) => prevData.filter((item) => !identifier(item)));
    }, []);
    
    return {
        data,
        setData,
        findItem,
        addItem,
        addBulkItems,
        updateItem,
        deleteItem,
    };
}
