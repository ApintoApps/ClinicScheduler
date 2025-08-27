
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

// This is a generic hook to manage any kind of data in localStorage.
export function useLocalStorageManager<T>(key: string, initialData: T[]) {
    const initialDataRef = useRef(initialData);
    const [updateCount, setUpdateCount] = useState(0);

    const [data, setData] = useState<T[]>(() => {
        // This function now only runs on the client, preventing SSR issues.
        if (typeof window === 'undefined') {
            return initialDataRef.current;
        }
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialDataRef.current;
        } catch (error) {
            console.error(error);
            return initialDataRef.current;
        }
    });

    const forceUpdate = useCallback(() => {
        const item = window.localStorage.getItem(key);
        setData(item ? JSON.parse(item) : initialDataRef.current);
        setUpdateCount(count => count + 1); // Force re-render on components using this hook
    }, [key]);

    // Effect to initialize data from localStorage on mount (client-side only)
    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        try {
            const item = window.localStorage.getItem(key);
            if (item) {
                setData(JSON.parse(item));
            } else {
                // If no data in localStorage, initialize it with the default data
                window.localStorage.setItem(key, JSON.stringify(initialDataRef.current));
                setData(initialDataRef.current);
            }
        } catch (error) {
            console.error(`Error reading localStorage key “${key}”:`, error);
        }
    }, [key]);

    // Effect to update localStorage whenever data changes
    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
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
        forceUpdate,
    };
}
