import { Stack, Typography } from '@mui/material'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import SecondaryButton from '@/components/ui/SecondaryButton'
import { monoFont } from '@/theme'
import { toApiError } from '@/utils/apiError'
import type { Uld } from '../types/Load'

interface SelectionBarProps {
    selected: Uld | undefined
    editReason: string | undefined // set = read-only, with the reason
    busy: boolean
    error: unknown
    onRemove: () => void
    onCancel: () => void
}

export default function SelectionBar({ selected, editReason, busy, error, onRemove, onCancel }: SelectionBarProps) {
    return (
        <Stack spacing={0.5}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{
                    alignItems: { sm: 'center' },
                    border: 1,
                    borderColor: selected ? 'primary.main' : 'divider',
                    borderRadius: 3,
                    px: 2,
                    py: 1,
                    minHeight: 52,
                }}
            >
                <InfoOutlinedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                <Typography sx={{ flex: 1 }}>
                    {editReason ? (
                        editReason
                    ) : selected ? (
                        <>
                            <Typography component="span" sx={{ fontFamily: monoFont, fontWeight: 700 }}>{selected.code}</Typography>{' '}
                            selected · click a free position to {selected.position ? 'move it' : 'place it'}.
                        </>
                    ) : (
                        'Select a ULD in the cargo list or on the deck, then click a free position.'
                    )}
                </Typography>
                {selected && !editReason && (
                    <Stack direction="row" spacing={1}>
                        {selected.position && (
                            <SecondaryButton size="small" disabled={busy} onClick={onRemove}>
                                Take off deck
                            </SecondaryButton>
                        )}
                        <SecondaryButton size="small" disabled={busy} onClick={onCancel}>
                            Cancel
                        </SecondaryButton>
                    </Stack>
                )}
            </Stack>
            {error != null && (
                <Typography variant="body2" sx={{ color: 'error.main', px: 2 }}>
                    {toApiError(error).message}
                </Typography>
            )}
        </Stack>
    )
}