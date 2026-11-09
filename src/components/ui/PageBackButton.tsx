import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { Link } from 'react-router'
import SecondaryButton from '@/components/ui/SecondaryButton'

interface PageBackButtonProps {
    to: string
    children: string
}

export default function PageBackButton({ to, children }: PageBackButtonProps) {
    return (
        <SecondaryButton component={Link} to={to} startIcon={<ArrowBackIcon />} sx={{ alignSelf: 'flex-start' }}>
            {children}
        </SecondaryButton>
    )
}
