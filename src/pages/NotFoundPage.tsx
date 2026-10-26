import { Stack, Typography } from '@mui/material'
import { Link } from 'react-router'
import { monoFont } from '../theme'
import PrimaryButton from '../components/PrimaryButton'

export default function NotFoundPage() {
    return (
        <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 8 }}>
            <Typography variant="h2" sx={{ fontFamily: monoFont }}>404</Typography>
            <Typography variant="h5">Page not found</Typography>
            <Typography color="text.secondary">
                This address doesn't lead anywhere. Check the URL or go back to the flights.
            </Typography>
            <PrimaryButton component={Link} to="/flights">
                Back to flights
            </PrimaryButton>
        </Stack>
    )
}