import { useState, type ReactNode } from 'react'
import { LoadSelectionContext, createLoadSelectionStore } from '@/stores/loadSelectionStore'

export default function LoadSelectionProvider({ children }: { children: ReactNode }) {
    const [store] = useState(createLoadSelectionStore)
    return <LoadSelectionContext.Provider value={store}>{children}</LoadSelectionContext.Provider>
}
