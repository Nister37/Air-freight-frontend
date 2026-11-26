import { createContext, useContext } from 'react'
import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'

export interface LoadSelectionState {
    selectedCode: string | undefined
    toggleSelection: (code: string) => void
    clearSelection: () => void
}

// One instance per load screen: changing flights discards its browser-only selection.
export function createLoadSelectionStore() {
    return createStore<LoadSelectionState>()((set) => ({
        selectedCode: undefined,
        toggleSelection: (code) => set((state) => ({
            selectedCode: state.selectedCode === code ? undefined : code,
        })),
        clearSelection: () => set({ selectedCode: undefined }),
    }))
}

export const LoadSelectionContext = createContext<ReturnType<typeof createLoadSelectionStore> | null>(null)

export function useLoadSelection<T>(selector: (state: LoadSelectionState) => T) {
    const store = useContext(LoadSelectionContext)
    if (!store) throw new Error('Load selection requires LoadSelectionProvider.')
    return useStore(store, selector)
}
