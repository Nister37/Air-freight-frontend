import { Button, type ButtonProps } from '@mui/material'
import type { ElementType } from 'react'

export default function PrimaryButton<C extends ElementType = 'button'>(
    props: ButtonProps<C, { component?: C }>,
) {
    return <Button variant="contained" {...props} />
}