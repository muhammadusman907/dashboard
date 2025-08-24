import React from 'react'
import { Button, ButtonProps } from '../button'
import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn'

interface LoadingButtonProps extends ButtonProps {
  loading?: boolean
  children: React.ReactNode
}

export function LoadingButton({
  loading,
  children,
  disabled,
  ...props
}: LoadingButtonProps) {
  return (
    <Button
      disabled={loading || disabled}
      className={cn('flex items-center justify-center gap-2', props.className)}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </Button>
  )
}
