
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

// This is a generic hook to manage any kind of data in localStorage.
export function useLocalStorageManager<T>(key: string, initialData: T[]) {
    const initialDataRef = useRef(initialData);
    
    // Note: With database integration, we are no longer using localStorage for data persistence.
    // This hook will now primarily manage in-memory state during the component lifecycle.
    // The initial state is set from the initialData prop, not from localStorage.
    const [data, setData] = useState<T[]>(initialDataRef.current);
    const [updateCount, setUpdateCount] = useState(0);

    const forceUpdate = useCallback(() => {
        // This function can be used to manually trigger a re-render in components.
        // It no longer fetches from localStorage.
        setUpdateCount(count => count + 1);
    }, []);

    // Effect to update localStorage whenever data changes (kept for potential debugging or future use)
    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        try {
            // We can still write to localStorage for debugging, but it's not the source of truth.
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
